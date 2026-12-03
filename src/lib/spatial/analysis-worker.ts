import { buildSampleGrid, describeParcel, pointInRing, type Ring } from './geometry'
import { analyseTerrain } from './terrain'
import { assessFeasibility } from './feasibility'
import type {
  ClimateMetrics,
  ParcelAnalysis,
  SiteLocation,
  SoilMetrics,
  WorkerMessage,
} from './types'

const post = (msg: WorkerMessage) => self.postMessage(msg)

// What the visitor sees when one source is down. The underlying reason is logged
// for whoever is on support, not printed in the interface.
const UNAVAILABLE = {
  terrain: 'Terrain data could not be read for this area.',
  soil: 'Soil data is temporarily unavailable for this area.',
  climate: 'Climate data is temporarily unavailable for this area.',
} as const

/** Beyond this the boundary is not a field plan; it is a mis-drag or a region. */
const MAX_AREA_HA = 100_000
const LARGE_AREA_HA = 20_000

interface UnavailablePayload {
  available: false
  reason?: string
}

function isUnavailable(value: unknown): value is UnavailablePayload {
  return !!value && typeof value === 'object' && (value as { available?: unknown }).available === false
}

function referenceFor(centroid: [number, number]): string {
  const [lon, lat] = centroid
  const band = String.fromCharCode(65 + Math.floor(((lat + 90) / 180) * 26))
  const zone = Math.floor((lon + 180) / 6) + 1
  const serial = Math.abs(Math.round(lat * 10000) % 9973)
  return `TFA-${zone}${band}-${String(serial).padStart(4, '0')}`
}

function soilSamplePoints(ring: Ring, centroid: [number, number]): [number, number][] {
  const grid = buildSampleGrid(ring, 25)
  const inside = grid.points.filter((p) => pointInRing(p, ring))
  const pool = inside.length >= 4 ? inside : grid.points
  const step = Math.max(1, Math.floor(pool.length / 4))
  const picks: [number, number][] = [centroid]
  for (let i = 0; i < pool.length && picks.length < 5; i += step) picks.push(pool[i])
  return picks
}

async function resolveLocation(centroid: [number, number]): Promise<SiteLocation | null> {
  const [lon, lat] = centroid
  try {
    const res = await fetch(`/api/site?lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`, {
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) return null
    return (await res.json()) as SiteLocation
  } catch (err) {
    console.warn('[Terrafact] location lookup failed:', err)
    return null
  }
}

self.onmessage = async (event: MessageEvent<{ ring: Ring }>) => {
  const ring = event.data?.ring
  if (!ring || ring.length < 3) {
    post({ type: 'failed', message: 'The drawn boundary needs at least three points.' })
    return
  }

  try {
    post({ type: 'progress', stage: 'geometry', label: 'Computing parcel geometry' })
    const parcel = describeParcel(ring)

    if (parcel.areaHa < 0.01) {
      post({ type: 'failed', message: 'That parcel is smaller than 100 m2. Draw a larger boundary.' })
      return
    }

    if (parcel.areaHa > MAX_AREA_HA) {
      post({
        type: 'failed',
        message: `That boundary covers about ${Math.round(parcel.areaHa).toLocaleString('en-GB')} ha, far larger than a farm or estate. Draw the field you want assessed, or a section of it.`,
      })
      return
    }

    if (parcel.areaHa > LARGE_AREA_HA) {
      post({
        type: 'warning',
        stage: 'geometry',
        message: `This parcel is about ${Math.round(parcel.areaHa).toLocaleString('en-GB')} ha, so the ranking is a regional screen rather than a field plan.`,
      })
    }

    post({
      type: 'measured',
      stage: 'geometry',
      detail: `${parcel.areaHa.toFixed(2)} ha · ${ring.length} corners`,
    })

    post({ type: 'progress', stage: 'geometry', label: 'Locating the parcel' })
    const location = await resolveLocation(parcel.centroid)

    if (location?.isWater) {
      post({
        type: 'failed',
        message: `This boundary lies over water, so there is no land to assess. ${location.waterNote ?? ''} Draw a boundary on land.`,
      })
      return
    }

    post({ type: 'progress', stage: 'terrain', label: 'Sampling elevation and deriving slope' })
    let terrain = null
    try {
      terrain = await analyseTerrain(ring)
      post({
        type: 'measured',
        stage: 'terrain',
        detail: `${Math.round(terrain.elevation.mean)} m mean · ${terrain.slopeDeg.mean.toFixed(1)}° slope`,
      })
    } catch (err) {
      console.warn('[Terrafact] terrain unavailable:', err)
      post({ type: 'warning', stage: 'terrain', message: UNAVAILABLE.terrain })
    }

    post({ type: 'progress', stage: 'soil', label: 'Querying soil profile' })
    let soil: SoilMetrics | null = null
    try {
      const res = await fetch('/api/soil', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ points: soilSamplePoints(ring, parcel.centroid) }),
        // Defensive: never let a stalled route hold the whole assessment open.
        signal: AbortSignal.timeout(15_000),
      })
      if (!res.ok) throw new Error(await readError(res))
      const payload = (await res.json()) as SoilMetrics | UnavailablePayload
      if (isUnavailable(payload)) {
        console.warn('[Terrafact] soil unavailable:', payload.reason ?? 'no reason supplied')
        post({ type: 'warning', stage: 'soil', message: UNAVAILABLE.soil })
      } else {
        soil = payload
        post({
          type: 'measured',
          stage: 'soil',
          detail: `${payload.samples} samples · ${payload.textureClass ?? 'texture not reported'}`,
        })
      }
    } catch (err) {
      console.warn('[Terrafact] soil request failed:', err)
      post({ type: 'warning', stage: 'soil', message: UNAVAILABLE.soil })
    }

    post({ type: 'progress', stage: 'climate', label: 'Building ten-year climate normals' })
    let climate: ClimateMetrics | null = null
    try {
      const [lon, lat] = parcel.centroid
      const res = await fetch(`/api/climate?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`, {
        signal: AbortSignal.timeout(25_000),
      })
      if (!res.ok) throw new Error(await readError(res))
      const payload = (await res.json()) as ClimateMetrics | UnavailablePayload
      if (isUnavailable(payload)) {
        console.warn('[Terrafact] climate unavailable:', payload.reason ?? 'no reason supplied')
        post({ type: 'warning', stage: 'climate', message: UNAVAILABLE.climate })
      } else {
        climate = payload
        post({
          type: 'measured',
          stage: 'climate',
          detail: `${Math.round(payload.annualRainfallMm)} mm/yr · ${payload.yearsAnalysed} years`,
        })
      }
    } catch (err) {
      console.warn('[Terrafact] climate request failed:', err)
      post({ type: 'warning', stage: 'climate', message: UNAVAILABLE.climate })
    }

    if (!terrain && !soil && !climate) {
      post({ type: 'failed', message: 'No environmental data could be retrieved for this parcel.' })
      return
    }

    post({ type: 'progress', stage: 'scoring', label: 'Scoring crop suitability' })
    const feasibility = assessFeasibility({ parcel, terrain, soil, climate, location })

    const analysis: ParcelAnalysis = {
      parcel,
      terrain,
      soil,
      climate,
      location,
      feasibility,
      generatedAt: new Date().toISOString(),
      reference: referenceFor(parcel.centroid),
    }

    post({ type: 'complete', analysis })
  } catch (err) {
    post({ type: 'failed', message: readMessage(err) })
  }
}

function readMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'name' in err) {
    const name = (err as { name?: string }).name
    if (name === 'TimeoutError' || name === 'AbortError') return 'The data service did not answer in time.'
  }
  if (err instanceof TypeError) return 'The data service could not be reached.'
  return err instanceof Error ? err.message : 'Unexpected failure during analysis.'
}

async function readError(res: Response): Promise<string> {
  // Read once as text: a crashed route or an edge/proxy failure can answer with
  // an opaque body, and a status code alone tells the user nothing.
  const text = await res.text().catch(() => '')
  try {
    const body = JSON.parse(text) as { error?: string }
    if (body?.error) return body.error
  } catch {
    // Not JSON; fall through to the status-based wording.
  }

  if (res.status === 429) return 'The data service is rate limiting requests.'
  if (res.status >= 500) return 'The data service is temporarily unavailable.'

  const snippet = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140)
  return snippet ? `${snippet} (HTTP ${res.status})` : `The service returned HTTP ${res.status}.`
}

export {}
