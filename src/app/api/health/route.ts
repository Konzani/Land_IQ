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

type CacheStatus = 'not-configured' | 'reachable' | 'missing-schema' | 'unreachable'

async function checkCache(): Promise<{ configured: boolean; status: CacheStatus }> {
  const db = getSupabaseAdmin()
  if (!db) return { configured: false, status: 'not-configured' }

  const probe = await boundedCall<ProbeResult | null>(
    db.from('soil_cache').select('grid_id').limit(1) as unknown as PromiseLike<ProbeResult>,
    null,
    1200,
  )

  if (!probe) return { configured: true, status: 'unreachable' }
  if (!probe.error) return { configured: true, status: 'reachable' }
  // 42P01 = relation does not exist: the project answers but schema.sql has not run.
  if (probe.error.code === '42P01') return { configured: true, status: 'missing-schema' }
  return { configured: true, status: 'unreachable' }
}

export async function GET() {
  const cache = await checkCache()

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
        resend: process.env.RESEND_API_KEY ? 'configured' : 'missing',
        contactRecipient: process.env.CONTACT_TO || process.env.CONTACT_EMAIL ? 'set' : 'default',
      },
      limits: limitSettings(),
      checkedAt: new Date().toISOString(),
    },
    { headers: { 'cache-control': 'no-store' } },
  )
}
