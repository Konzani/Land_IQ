/**
 * Fair-use limits for the expensive part of the product: the model call behind
 * /api/report. Soil and climate lookups are free and cheap; the interpretation
 * is not, so the budget is guarded here.
 *
 * The counters are per process. That is deliberate for now: it needs no
 * infrastructure, and a restart only resets the window early. If the service
 * ever runs on more than one instance, move this into the database that
 * supabase/schema.sql already provisions.
 */

interface Bucket {
  hourly: number[]
  daily: number[]
}

export interface LimitSettings {
  perHour: number
  perDay: number
  globalPerDay: number
}

export type LimitVerdict =
  | { allowed: true }
  | { allowed: false; scope: 'hourly' | 'daily' | 'global'; retryAfterSeconds: number; message: string }

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const MAX_TRACKED_ADDRESSES = 5000

const addresses = new Map<string, Bucket>()
const globalHits: number[] = []

function envInt(name: string, fallback: number): number {
  const raw = Number(process.env[name])
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : fallback
}

export function limitSettings(): LimitSettings {
  return {
    perHour: envInt('REPORT_LIMIT_PER_HOUR', 5),
    perDay: envInt('REPORT_LIMIT_PER_DAY', 15),
    globalPerDay: envInt('REPORT_LIMIT_GLOBAL_PER_DAY', 250),
  }
}

function prune(hits: number[], now: number, windowMs: number): number[] {
  return hits.filter((t) => now - t < windowMs)
}

function forgetOldestIfNeeded() {
  if (addresses.size <= MAX_TRACKED_ADDRESSES) return
  const oldest = addresses.keys().next()
  if (!oldest.done) addresses.delete(oldest.value)
}

function humanWait(seconds: number): string {
  if (seconds >= 3600) {
    const hours = Math.ceil(seconds / 3600)
    return `${hours} hour${hours === 1 ? '' : 's'}`
  }
  const minutes = Math.max(1, Math.ceil(seconds / 60))
  return `${minutes} minute${minutes === 1 ? '' : 's'}`
}

export function checkReportLimit(ip: string, now = Date.now()): LimitVerdict {
  const settings = limitSettings()
  const current = addresses.get(ip) ?? { hourly: [], daily: [] }
  current.hourly = prune(current.hourly, now, HOUR)
  current.daily = prune(current.daily, now, DAY)

  const recentGlobal = prune(globalHits, now, DAY)
  globalHits.length = 0
  globalHits.push(...recentGlobal)

  if (settings.globalPerDay > 0 && recentGlobal.length >= settings.globalPerDay) {
    return {
      allowed: false,
      scope: 'global',
      retryAfterSeconds: 3600,
      message:
        'Terrafact has reached its assessment limit for today. Please try again tomorrow; the limit resets at midnight East Africa Time.',
    }
  }

  if (settings.perDay > 0 && current.daily.length >= settings.perDay) {
    const oldest = current.daily[0]
    const retryAfterSeconds = Math.max(60, Math.ceil((oldest + DAY - now) / 1000))
    return {
      allowed: false,
      scope: 'daily',
      retryAfterSeconds,
      message: `You have reached today's limit of ${settings.perDay} assessments. It resets in about ${humanWait(
        retryAfterSeconds,
      )}.`,
    }
  }

  if (settings.perHour > 0 && current.hourly.length >= settings.perHour) {
    const oldest = current.hourly[0]
    const retryAfterSeconds = Math.max(60, Math.ceil((oldest + HOUR - now) / 1000))
    return {
      allowed: false,
      scope: 'hourly',
      retryAfterSeconds,
      message: `That is ${settings.perHour} assessments in an hour, which is the current fair-use limit. Try again in about ${humanWait(
        retryAfterSeconds,
      )}.`,
    }
  }

  current.hourly.push(now)
  current.daily.push(now)
  globalHits.push(now)
  addresses.set(ip, current)
  forgetOldestIfNeeded()

  return { allowed: true }
}

/** Best-effort client address behind Cloudflare or a plain reverse proxy. */
export function clientAddress(headers: Headers): string {
  const cloudflare = headers.get('cf-connecting-ip')
  if (cloudflare) return cloudflare.trim()

  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  return headers.get('x-real-ip')?.trim() || 'unknown'
}
