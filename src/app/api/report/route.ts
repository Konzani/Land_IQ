import OpenAI from 'openai'
import { boundedCall, getSupabaseAdmin } from '../../../lib/supabase/server'
import { buildUserPrompt, SYSTEM_PROMPT } from '../../../lib/ai/prompt'
import { rankCrops } from '../../../lib/agronomy/suitability'
import type { ParcelAnalysis } from '../../../lib/spatial/types'

export const runtime = 'edge'

// The streamed interpretation usually takes 10-20 s; hosted platforms that honour
// this need the allowance or they cut the response mid-sentence.
export const maxDuration = 60

const MODEL = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'

async function withinRateLimit(req: Request): Promise<boolean> {
  const db = getSupabaseAdmin()
  if (!db) return true
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  // Bounded and fail-open: a slow rate-limit lookup must not delay or block the
  // interpretation the visitor asked for.
  type RateLimitResult = { data: unknown; error: { message: string } | null }
  const result = await boundedCall(
    db.rpc('check_rate_limit', { user_ip: ip }) as unknown as PromiseLike<RateLimitResult>,
    { data: null, error: { message: 'rate-limit lookup timed out' } },
  )
  if (result.error) {
    console.warn('Rate limit check unavailable, allowing request:', result.error.message)
    return true
  }
  return result.data !== false
}

export async function POST(req: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return new Response('The reporting service is not configured. Set DEEPSEEK_API_KEY.', { status: 503 })
  }

  if (!(await withinRateLimit(req))) {
    return new Response('You have reached the hourly report limit. Try again later.', { status: 429 })
  }

  let analysis: ParcelAnalysis
  try {
    analysis = (await req.json()) as ParcelAnalysis
  } catch {
    return new Response('Send the parcel analysis as a JSON body.', { status: 400 })
  }

  if (!analysis?.parcel?.ring?.length) {
    return new Response('The analysis payload is missing parcel geometry.', { status: 400 })
  }

  const client = new OpenAI({ baseURL: 'https://api.deepseek.com', apiKey })

  let stream: Awaited<ReturnType<typeof client.chat.completions.create>>
  try {
    stream = await client.chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      max_tokens: 1600,
      stream: true,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(analysis, rankCrops(analysis)) },
      ],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    // Prompt assembly happens inside this block, so do not blame the model for
    // every failure; report it as a generation failure instead.
    return new Response(`The report could not be generated: ${message}`, { status: 502 })
  }

  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream as AsyncIterable<{
          choices: { delta?: { content?: string | null } }[]
        }>) {
          const text = chunk.choices?.[0]?.delta?.content
          if (text) controller.enqueue(encoder.encode(text))
        }
      } catch {
        controller.enqueue(encoder.encode('\n\nThe report stream was interrupted before it finished.'))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-accel-buffering': 'no',
    },
  })
}
