import { NextResponse } from 'next/server'
import { readCache, writeCache } from '../../../lib/supabase/server'
import type { SoilMetrics } from '../../../lib/spatial/types'

const ENDPOINT = 'https://rest.isric.org/soilgrids/v2.0/properties/query'
const PROPERTIES = ['phh2o', 'soc', 'clay', 'sand', 'silt', 'nitrogen', 'cec']
const DEPTHS = ['0-5cm', '5-15cm', '15-30cm']
const CACHE_MS = 1000 * 60 * 60 * 24 * 180
// Kept short on purpose: hosted platforms commonly cut a request off around
// 10-15 s, and a soil timeout must not become the whole page's failure.
const SAMPLE_TIMEOUT_MS = 4_000

export const maxDuration = 30

/**
 * Some hosting layers (proxies, custom fetch shims) do not honour
 * `AbortSignal.timeout`, so the deadline is also enforced in plain JavaScript.
 * Whichever fires first wins; the signal still cancels the socket where supported.
 */
function withDeadline<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} did not respond within ${ms / 1000} seconds`)), ms)
    work.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

interface IsricLayer {
  name: string
  unit_measure?: { d_factor?: number }
  depths?: { label: string; values?: Record<string, number | null> }[]
}

function mean(values: number[]): number | null {
  const v = values.filter((n) => Number.isFinite(n))
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

function textureClass(clay: number, sand: number, silt: number): string {
  if (clay >= 40) return sand >= 45 ? 'sandy clay' : silt >= 40 ? 'silty clay' : 'clay'
  if (clay >= 27) return sand >= 45 ? 'sandy clay loam' : silt >= 28 ? 'silty clay loam' : 'clay loam'
  if (sand >= 85) return 'sand'
  if (sand >= 70) return 'loamy sand'
  if (silt >= 80) return 'silt'
  if (silt >= 50) return 'silt loam'
  if (sand >= 43 && clay < 20) return 'sandy loam'
  return 'loam'
}

function drainageOf(clay: number, sand: number): SoilMetrics['drainage'] {
  if (sand >= 65 || clay < 18) return 'good'
  if (clay >= 40) return 'poor'
  return 'moderate'
}

async function queryPoint(lon: number, lat: number) {
  const params = new URLSearchParams()
  params.set('lon', lon.toFixed(5))
  params.set('lat', lat.toFixed(5))
  PROPERTIES.forEach((p) => params.append('property', p))
  DEPTHS.forEach((d) => params.append('depth', d))
  params.append('value', 'mean')

  const res = await withDeadline(
    fetch(`${ENDPOINT}?${params.toString()}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(SAMPLE_TIMEOUT_MS),
    }),
    SAMPLE_TIMEOUT_MS,
    'SoilGrids',
  )
  if (!res.ok) throw new Error(`SoilGrids returned ${res.status}`)
  const json = (await res.json()) as { properties?: { layers?: IsricLayer[] } }

  const out: Record<string, number> = {}
  for (const layer of json.properties?.layers ?? []) {
    const factor = layer.unit_measure?.d_factor ?? 1
    const values = (layer.depths ?? [])
      .map((d) => d.values?.mean)
      .filter((n): n is number => typeof n === 'number')
      .map((n) => n / factor)
    const m = mean(values)
    if (m !== null) out[layer.name] = m
  }
  return out
}

export async function POST(req: Request) {
  let body: { points?: [number, number][] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Send a JSON body with a points array.' }, { status: 400 })
  }

  const points = (body.points ?? []).slice(0, 5)
  if (!points.length) {
    return NextResponse.json(
      { error: 'No sample points supplied. Send at least one [lon, lat] pair.' },
      { status: 400 },
    )
  }

  const cacheKey = points
    .map(([lon, lat]) => `${lon.toFixed(2)},${lat.toFixed(2)}`)
    .sort()
    .join('|')

  const cached = await readCache<SoilMetrics>('soil_cache', cacheKey, CACHE_MS)
  if (cached) return NextResponse.json(cached)

  // Sample points are independent, so fetch them together: five sequential
  // requests can otherwise stack up to five timeouts before the parcel answers.
  const settled = await Promise.allSettled(points.map(([lon, lat]) => queryPoint(lon, lat)))
  const results: Record<string, number>[] = []
  const failures: string[] = []
  for (const outcome of settled) {
    if (outcome.status === 'fulfilled') {
      results.push(outcome.value)
    } else {
      // A single failed sample should not sink the whole read, but the reason has
      // to survive so a total outage is not reported as a missing parcel.
      const reason = outcome.reason
      const name = reason && typeof reason === 'object' ? (reason as { name?: string }).name : undefined
      if (name === 'TimeoutError' || name === 'AbortError') {
        failures.push(`SoilGrids did not respond within ${SAMPLE_TIMEOUT_MS / 1000} seconds`)
      } else {
        failures.push(reason instanceof Error ? reason.message : 'unknown error')
      }
    }
  }

  if (!results.length) {
    // A previous reading of this grid cell is better than a blank gap: serve it
    // flagged as stale rather than dropping soil from the assessment entirely.
    const stale = await readCache<SoilMetrics>('soil_cache', cacheKey, Number.MAX_SAFE_INTEGER)
    if (stale) return NextResponse.json({ ...stale, stale: true })

    const reason = failures[0] ?? 'no response from SoilGrids'
    // Deliberately 200, not 502: some CDNs rewrite a 5xx body with their own error
    // page, which hides the reason from the UI. `available: false` keeps the
    // contract explicit and the explanation intact.
    return NextResponse.json({
      available: false,
      reason: `SoilGrids did not return data for this parcel (${reason}).`,
    })
  }

  const pick = (key: string) => mean(results.map((r) => r[key]).filter((n): n is number => n != null))

  const clay = pick('clay')
  const sand = pick('sand')
  const silt = pick('silt')

  const metrics: SoilMetrics = {
    ph: pick('phh2o'),
    organicCarbonPct: (() => {
      const soc = pick('soc')
      return soc == null ? null : soc / 10
    })(),
    clayPct: clay,
    sandPct: sand,
    siltPct: silt,
    nitrogenPct: (() => {
      const n = pick('nitrogen')
      return n == null ? null : n / 10
    })(),
    cec: pick('cec'),
    textureClass: clay != null && sand != null && silt != null ? textureClass(clay, sand, silt) : null,
    drainage: clay != null && sand != null ? drainageOf(clay, sand) : null,
    samples: results.length,
    source: 'ISRIC SoilGrids v2.0 (CC BY 4.0)',
  }

  await writeCache('soil_cache', cacheKey, metrics)
  return NextResponse.json(metrics)
}
