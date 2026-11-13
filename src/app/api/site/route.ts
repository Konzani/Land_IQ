import { NextResponse } from 'next/server'
import { siteConfig } from '@/lib/site'

/**
 * Resolves the parcel centroid to a place and country, and answers the first
 * sanity question the tool has to get right: is there land here at all?
 *
 * OpenStreetMap's Nominatim answers "Unable to geocode" for water: open sea,
 * lakes and large rivers have no addressable place. Elevation then separates an
 * inland water body from the open sea. Results are cached in process memory
 * because Nominatim's usage policy is one request per second.
 */

const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse'
const ELEVATION = 'https://api.open-meteo.com/v1/elevation'
// Nominatim's usage policy asks for an identifying agent with a contact address.
const USER_AGENT = `Terrafact/1.0 (land suitability assessment; ${siteConfig.contactEmail})`
const TIMEOUT_MS = 6_000
const TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_ENTRIES = 2000
// Bump when the shape or language of cached payloads changes.
const CACHE_VERSION = 'v2'

interface SitePayload {
  resolved: boolean
  country: string | null
  countryCode: string | null
  admin1: string | null
  place: string | null
  isWater: boolean
  waterNote: string | null
}

const cache = new Map<string, { at: number; payload: SitePayload }>()

function remember(key: string, payload: SitePayload) {
  cache.set(key, { at: Date.now(), payload })
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next()
    if (!oldest.done) cache.delete(oldest.value)
  }
}

async function elevationAt(lat: number, lon: number): Promise<number | null> {
  try {
    const res = await fetch(`${ELEVATION}?latitude=${lat}&longitude=${lon}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return null
    const json = (await res.json()) as { elevation?: number[] }
    const value = json.elevation?.[0]
    return typeof value === 'number' && Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

async function reverseGeocode(lat: number, lon: number) {
  const res = await fetch(
    `${NOMINATIM}?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&zoom=10&addressdetails=1&accept-language=en`,
    {
      headers: { accept: 'application/json', 'accept-language': 'en', 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  )
  if (!res.ok) return { ok: false as const }
  return { ok: true as const, json: (await res.json()) as Record<string, unknown> }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const latParam = url.searchParams.get('lat')
  const lonParam = url.searchParams.get('lon')
  const lat = Number(latParam)
  const lon = Number(lonParam)

  const missing = latParam === null || lonParam === null || !latParam.trim() || !lonParam.trim()
  if (missing || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json({ error: 'Supply numeric lat (-90 to 90) and lon (-180 to 180) parameters.' }, { status: 400 })
  }

  const key = `${CACHE_VERSION}:${lat.toFixed(3)},${lon.toFixed(3)}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL_MS) {
    return NextResponse.json(hit.payload, { headers: { 'cache-control': 'public, max-age=86400' } })
  }

  let payload: SitePayload = {
    resolved: false,
    country: null,
    countryCode: null,
    admin1: null,
    place: null,
    isWater: false,
    waterNote: null,
  }

  try {
    const result = await reverseGeocode(lat, lon)

    if (!result.ok) {
      // Treat a failed lookup as unresolved rather than guessing; the analysis
      // proceeds and the interface says the location could not be identified.
    } else if (typeof result.json.error === 'string') {
      const elevation = await elevationAt(lat, lon)
      const lowland = elevation != null && elevation <= 2
      payload = {
        resolved: true,
        country: null,
        countryCode: null,
        admin1: null,
        place: null,
        isWater: true,
        waterNote: lowland
          ? 'No land was found at this point; the elevation is at sea level, which indicates open water.'
          : 'No land was found at this point; the elevation is above sea level, which indicates an inland water body.',
      }
    } else {
      const address = (result.json.address ?? {}) as Record<string, string | undefined>
      const displayName = typeof result.json.display_name === 'string' ? result.json.display_name : ''
      payload = {
        resolved: true,
        country: address.country ?? null,
        countryCode: address.country_code ? address.country_code.toUpperCase() : null,
        admin1: address.state ?? address.region ?? address.county ?? null,
        place: typeof result.json.name === 'string' && result.json.name ? result.json.name : displayName.split(',')[0] || null,
        isWater: false,
        waterNote: null,
      }
    }
  } catch {
    // Network timeout: leave unresolved, never block the assessment on a geocode.
  }

  remember(key, payload)
  return NextResponse.json(payload, { headers: { 'cache-control': 'public, max-age=86400' } })
}
