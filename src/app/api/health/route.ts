import { NextResponse } from 'next/server'
import { boundedCall, getSupabaseAdmin } from '@/lib/supabase/server'
import { limitSettings } from '@/lib/rate-limit'
import { siteConfig } from '@/lib/site'

/**
 * Deployment self-check. Reports only whether each integration is configured and
 * whether it answers — never a URL, key, project reference or secret value — so
 * it is safe to leave reachable without authentication.
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 10

interface ProbeResult {
  data: unknown
  error: { code?: string; message?: string } | null
}

type ProviderStatus = 'up' | 'down'

async function probe(url: string, ms = 3000): Promise<ProviderStatus> {
  try {
    const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(ms) })
    return res.ok ? 'up' : 'down'
  } catch {
    return 'down'
  }
}

async function providerHealth() {
  // Cheap, representative reads: one soil sample and one elevation lookup.
  const [soil, climate] = await Promise.all([
    probe(
      'https://rest.isric.org/soilgrids/v2.0/properties/query?lon=36.8219&lat=-1.2921&property=phh2o&depth=0-5cm&value=mean',
    ),
    probe('https://api.open-meteo.com/v1/elevation?latitude=-1.2921&longitude=36.8219'),
  ])
  return { soil, climate }
}

type CacheStatus =
  | 'not-configured'
  | 'reachable'
  | 'missing-schema'
  | 'auth-failed'
  | 'network-error'
  | 'error'

async function checkCache(): Promise<{ configured: boolean; status: CacheStatus; code: string | null }> {
  const db = getSupabaseAdmin()
  if (!db) return { configured: false, status: 'not-configured', code: null }

  const probe = await boundedCall<ProbeResult | null>(
    db.from('soil_cache').select('grid_id').limit(1) as unknown as PromiseLike<ProbeResult>,
    null,
    2000,
  )

  if (!probe) return { configured: true, status: 'network-error', code: 'timeout' }
  if (!probe.error) return { configured: true, status: 'reachable', code: null }

  const code = probe.error.code ?? null
  const message = (probe.error.message ?? '').toLowerCase()

  // 42P01 / PGRST205: the project answers and the key is accepted, but schema.sql
  // has not been applied to it yet.
  if (code === '42P01' || code === 'PGRST205' || message.includes('could not find the table')) {
    return { configured: true, status: 'missing-schema', code }
  }
  // A rejected key: present but not valid for this project.
  if (code === '401' || code === 'PGRST301' || message.includes('invalid api key') || message.includes('jwt')) {
    return { configured: true, status: 'auth-failed', code }
  }
  if (message.includes('fetch failed') || message.includes('enotfound') || code === 'ENOTFOUND' || code === 'ETIMEDOUT') {
    return { configured: true, status: 'network-error', code }
  }
  return { configured: true, status: 'error', code }
}

export async function GET() {
  const [cache, providers] = await Promise.all([checkCache(), providerHealth()])

  // The project hostname is not a credential - it appears in any Supabase client
  // app and grants nothing without a key - and it is the only way to identify
  // which project a deployment is pointing at. Never include the key itself.
  let supabaseHost: string | null = null
  try {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (raw) supabaseHost = new URL(raw).hostname
  } catch {
    supabaseHost = null
  }

  return NextResponse.json(
    {
      ok: true,
      site: siteConfig.url,
      integrations: {
        deepseek: process.env.DEEPSEEK_API_KEY ? 'configured' : 'missing',
        supabase: cache.configured ? 'configured' : 'missing',
        supabaseHost,
        supabaseCache: cache.status,
        supabaseErrorCode: cache.code,
        resend: process.env.RESEND_API_KEY ? 'configured' : 'missing',
        contactRecipient: process.env.CONTACT_TO || process.env.CONTACT_EMAIL ? 'set' : 'default',
      },
      providers,
      limits: limitSettings(),
      checkedAt: new Date().toISOString(),
    },
    { headers: { 'cache-control': 'no-store' } },
  )
}
