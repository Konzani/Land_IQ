import OpenAI from 'openai'
import { buildUserPrompt, SYSTEM_PROMPT } from '../../../lib/ai/prompt'
import { rankCrops } from '../../../lib/agronomy/suitability'
import { checkReportLimit, clientAddress } from '../../../lib/rate-limit'
import type { ParcelAnalysis } from '../../../lib/spatial/types'

// Node runtime on purpose: the fair-use counters in lib/rate-limit.ts live in
// module scope, which an edge isolate does not preserve reliably.
export const maxDuration = 60

const MODEL = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'

export async function POST(req: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return new Response('The reporting service is not configured. Set DEEPSEEK_API_KEY.', { status: 503 })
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

  // Fair-use budget. Checked after validation so a malformed request never
  // consumes someone's allowance, and before the model call so the paid call is
  // what the limit actually protects.
  const verdict = checkReportLimit(clientAddress(req.headers))
  if (!verdict.allowed) {
    return new Response(verdict.message, {
      status: 429,
      headers: {
        'retry-after': String(verdict.retryAfterSeconds),
        'cache-control': 'no-store',
      },
    })
  }

  const client = new OpenAI({ baseURL: 'https://api.deepseek.com', apiKey })
  const encoder = new TextEncoder()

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
