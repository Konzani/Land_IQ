import { NextResponse } from 'next/server'
import { readCache, writeCache } from '../../../lib/supabase/server'
import type { ClimateMetrics, MonthlyClimate } from '../../../lib/spatial/types'

const ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive'
const YEARS = 10
const CACHE_MS = 1000 * 60 * 60 * 24 * 30

interface ArchiveResponse {
  daily?: {
    time: string[]
    temperature_2m_max: (number | null)[]
    temperature_2m_min: (number | null)[]
    precipitation_sum: (number | null)[]
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const latParam = url.searchParams.get('lat')
  const lonParam = url.searchParams.get('lon')
  const lat = Number(latParam)
  const lon = Number(lonParam)

  // Number(null) is 0, so an absent parameter used to pass validation and return
  // a full record for 0°N 0°E. Reject missing, blank, non-numeric and out-of-range.
  const missing = latParam === null || lonParam === null || !latParam.trim() || !lonParam.trim()
  if (missing || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json(
      { error: 'Supply numeric lat (-90 to 90) and lon (-180 to 180) parameters.' },
      { status: 400 },
    )
  }

  const gridKey = `${(Math.round(lat * 10) / 10).toFixed(1)},${(Math.round(lon * 10) / 10).toFixed(1)}`
  const cached = await readCache<ClimateMetrics>('climate_cache', gridKey, CACHE_MS)
  if (cached) return NextResponse.json(cached)

  // A previous reading beats a blank gap: serve it flagged as stale.
  const degrade = async (reason: string) => {
    const stale = await readCache<ClimateMetrics>('climate_cache', gridKey, Number.MAX_SAFE_INTEGER)
    if (stale) return NextResponse.json({ ...stale, stale: true })
    return NextResponse.json({ available: false, reason })
  }

  const end = new Date()
  end.setDate(end.getDate() - 7)
  const start = new Date(end)
  start.setFullYear(start.getFullYear() - YEARS)

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    start_date: start.toISOString().slice(0, 10),
    end_date: end.toISOString().slice(0, 10),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
    timezone: 'auto',
  })

  const res = await fetch(`${ARCHIVE}?${params.toString()}`, { signal: AbortSignal.timeout(15_000) })
  if (!res.ok) {
    // 200, not 502: CDNs rewrite 5xx bodies with their own error page, which would
    // hide this reason from the interface.
    return degrade(`The climate archive returned ${res.status}.`)
  }

  const json = (await res.json()) as ArchiveResponse
  const daily = json.daily
  if (!daily?.time?.length) {
    return degrade('No climate record exists for this location.')
  }

  // Only calendar years the archive covers end to end make usable normals: the
  // current partial year and the truncated first year would otherwise inflate
  // every monthly and annual figure.
  const startYear = start.getFullYear()
  const endYear = end.getFullYear()
  const years = new Set<number>()
  for (const date of daily.time) years.add(Number(date.slice(0, 4)))
  const completeYears = [...years].filter((y) => y !== startYear && y !== endYear).sort((a, b) => a - b)

  if (!completeYears.length) {
    return degrade('The climate archive returned no complete calendar year.')
  }
  const completeSet = new Set(completeYears)

  const monthlyRain = Array.from({ length: 12 }, () => [] as number[])
  const monthlyTMax = Array.from({ length: 12 }, () => [] as number[])
  const monthlyTMin = Array.from({ length: 12 }, () => [] as number[])
  const yearlyRain = new Map<number, number>()

  let absMin = Infinity
  let frostDays = 0
  let gdd = 0
  let tMaxSum = 0
  let tMinSum = 0
  let tCount = 0

  for (let i = 0; i < daily.time.length; i++) {
    const date = daily.time[i]
    const month = Number(date.slice(5, 7)) - 1
    const year = Number(date.slice(0, 4))
    if (!completeSet.has(year)) continue
    const tMax = daily.temperature_2m_max[i]
    const tMin = daily.temperature_2m_min[i]
    const rain = daily.precipitation_sum[i]

    if (typeof rain === 'number') {
      monthlyRain[month].push(rain)
      yearlyRain.set(year, (yearlyRain.get(year) ?? 0) + rain)
    }
    if (typeof tMax === 'number' && typeof tMin === 'number') {
      monthlyTMax[month].push(tMax)
      monthlyTMin[month].push(tMin)
      tMaxSum += tMax
      tMinSum += tMin
      tCount++
      absMin = Math.min(absMin, tMin)
      if (tMin <= 0) frostDays++
      gdd += Math.max(0, (tMax + tMin) / 2 - 10)
    }
  }

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)
  const yearsCounted = completeYears.length

  const monthly: MonthlyClimate[] = monthlyRain.map((rains, m) => ({
    month: m + 1,
    rainfallMm: (rains.reduce((a, b) => a + b, 0) / yearsCounted) || 0,
    tMaxC: avg(monthlyTMax[m]),
    tMinC: avg(monthlyTMin[m]),
  }))

  const annualRainfallMm = completeYears.reduce((a, y) => a + (yearlyRain.get(y) ?? 0), 0) / yearsCounted

  const longRainsMm = monthly.slice(2, 5).reduce((a, m) => a + m.rainfallMm, 0)
  const shortRainsMm = monthly.slice(9, 12).reduce((a, m) => a + m.rainfallMm, 0)
  const dryMonths = monthly.filter((m) => m.rainfallMm < 60).length
  const wettestMonth = monthly.reduce((best, m) => (m.rainfallMm > best.rainfallMm ? m : best), monthly[0]).month

  const peaks = monthly.filter(
    (m, i) =>
      m.rainfallMm > monthly[(i + 11) % 12].rainfallMm &&
      m.rainfallMm > monthly[(i + 1) % 12].rainfallMm &&
      m.rainfallMm > annualRainfallMm / 12,
  ).length

  const metrics: ClimateMetrics = {
    annualRainfallMm,
    meanTempC: tCount ? (tMaxSum + tMinSum) / (2 * tCount) : 0,
    meanTMaxC: tCount ? tMaxSum / tCount : 0,
    meanTMinC: tCount ? tMinSum / tCount : 0,
    absMinTempC: Number.isFinite(absMin) ? absMin : 0,
    frostDaysPerYear: frostDays / yearsCounted,
    gddBase10: gdd / yearsCounted,
    dryMonths,
    wettestMonth,
    longRainsMm,
    shortRainsMm,
    rainfallPattern: peaks >= 2 ? 'bimodal' : peaks === 1 ? 'unimodal' : 'aseasonal',
    monthly,
    yearsAnalysed: yearsCounted,
    source: 'ERA5 reanalysis via Open-Meteo (CC BY 4.0)',
  }

  await writeCache('climate_cache', gridKey, metrics)
  return NextResponse.json(metrics)
}
