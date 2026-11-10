import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null | undefined

// The cache is an optimisation, never a dependency. Every call is bounded so a
// slow or unreachable Supabase project cannot hold a soil or climate response
// open long enough for the host's proxy to answer 502 on our behalf.
const CACHE_TIMEOUT_MS = 750

export function boundedCall<T>(work: PromiseLike<T>, fallback: T, ms = CACHE_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms)
    work.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      () => {
        clearTimeout(timer)
        resolve(fallback)
      },
    )
  })
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (client !== undefined) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null
  return client
}

interface CacheRow {
  payload?: unknown
  cached_at?: string
}

export async function readCache<T>(table: string, key: string, maxAgeMs: number): Promise<T | null> {
  const db = getSupabaseAdmin()
  if (!db) return null

  const result = await boundedCall<{ data: CacheRow | null } | null>(
    db.from(table).select('payload, cached_at').eq('grid_id', key).maybeSingle(),
    null,
  )
  const data = result?.data
  if (!data?.cached_at) return null
  if (Date.now() - new Date(data.cached_at).getTime() > maxAgeMs) return null
  return data.payload as T
}

export async function writeCache(table: string, key: string, payload: unknown): Promise<void> {
  const db = getSupabaseAdmin()
  if (!db) return
  // Fire and forget: the response must not wait on a cache write.
  void boundedCall(db.from(table).upsert({ grid_id: key, payload, cached_at: new Date().toISOString() }), null)
}
