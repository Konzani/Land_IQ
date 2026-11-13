import { NextResponse } from 'next/server'
import { boundedCall, getSupabaseAdmin } from '@/lib/supabase/server'
import { siteConfig } from '@/lib/site'

const LIMITS = { name: 120, email: 200, topic: 80, message: 5000 }
const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_WINDOW = 5

// Best-effort in-memory limiter. It resets on redeploy and is per instance; it is
// here to stop casual form spam, not to be a security boundary.
const recent = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  hits.push(now)
  recent.set(ip, hits)
  return hits.length > MAX_PER_WINDOW
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function deliverByEmail(payload: { name: string; email: string; topic: string; message: string }) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO ?? process.env.CONTACT_EMAIL ?? siteConfig.contactEmail
  if (!apiKey) return false

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? `Terrafact <onboarding@resend.dev>`,
      to: [to],
      reply_to: payload.email,
      subject: `[Terrafact] ${payload.topic}`,
      text: `From: ${payload.name} <${payload.email}>\nTopic: ${payload.topic}\n\n${payload.message}`,
    }),
    signal: AbortSignal.timeout(10_000),
  })

  if (!res.ok) {
    throw new Error(`The mail provider returned ${res.status}`)
  }
  return true
}

async function deliverToDatabase(payload: { name: string; email: string; topic: string; message: string }) {
  const db = getSupabaseAdmin()
  if (!db) return false

  type InsertResult = { error: { message: string } | null }
  const result = await boundedCall(
    db.from('contact_messages').insert({
      name: payload.name,
      email: payload.email,
      topic: payload.topic,
      message: payload.message,
    }) as unknown as PromiseLike<InsertResult>,
    { error: { message: 'The message store did not respond in time.' } },
  )

  if (result.error) throw new Error(result.error.message)
  return true
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Send the message as a JSON body.' }, { status: 400 })
  }

  // Honeypot: a filled "website" field means a bot. Accept silently.
  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true })
  }

  const payload = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    topic: clean(body.topic, LIMITS.topic) || 'Something else',
    message: clean(body.message, LIMITS.message),
  }

  if (!payload.name || !payload.email || !payload.message) {
    return NextResponse.json({ error: 'Name, email and message are all required.' }, { status: 400 })
  }
  if (!looksLikeEmail(payload.email)) {
    return NextResponse.json({ error: 'That email address does not look valid.' }, { status: 400 })
  }
  if (payload.message.length < 10) {
    return NextResponse.json({ error: 'Please add a little more detail to the message.' }, { status: 400 })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'Too many messages from this address. Try again later.' }, { status: 429 })
  }

  try {
    if (await deliverByEmail(payload)) return NextResponse.json({ ok: true })
    if (await deliverToDatabase(payload)) return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Contact delivery failed:', err instanceof Error ? err.message : err)
    // 503 rather than 502: Cloudflare and similar proxies rewrite 502 bodies with
    // their own error page, which would hide the fallback address from the form.
    return NextResponse.json(
      {
        error: 'We could not deliver your message right now. Please email us instead.',
        fallbackEmail: siteConfig.contactEmail,
      },
      { status: 503 },
    )
  }

  // No mail provider and no database are configured. Say so instead of pretending
  // the message was received, and hand the visitor a working alternative.
  return NextResponse.json(
    {
      error: 'The contact form is not connected to an inbox on this deployment yet.',
      fallbackEmail: siteConfig.contactEmail,
    },
    { status: 503 },
  )
}
