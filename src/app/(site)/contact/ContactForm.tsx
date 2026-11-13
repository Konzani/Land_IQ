'use client'

import { useState, type FormEvent } from 'react'
import { track } from '@vercel/analytics/react'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const TOPICS = [
  'An assessment looks wrong',
  'Problem with a downloaded report',
  'Privacy or data request',
  'Partnership or press',
  'Something else',
]

const FIELD =
  'mt-1 w-full rounded-sheet border border-rule bg-linen-pale px-3 py-2 text-sm text-ink placeholder:text-ink-faint/70 transition-colors focus:border-nitisol focus:outline-none'
const LABEL = 'block text-micro uppercase tracking-[0.12em] text-ink-faint'

export default function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [fallback, setFallback] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setStatus('sending')
    setError('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          topic: data.get('topic'),
          message: data.get('message'),
          website: data.get('website'),
        }),
      })

      const payload = (await res.json().catch(() => ({}))) as { error?: string; fallbackEmail?: string }

      if (res.ok) {
        setStatus('sent')
        form.reset()
        track('contact_submitted')
        return
      }

      setStatus('error')
      setError(payload.error ?? 'The message could not be sent. Please try again.')
      setFallback(payload.fallbackEmail ?? fallbackEmail)
    } catch {
      setStatus('error')
      setError('The message could not be sent. Check your connection and try again.')
      setFallback(fallbackEmail)
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL} htmlFor="name">
            Your name
          </label>
          <input id="name" name="name" required maxLength={120} autoComplete="name" className={FIELD} />
        </div>
        <div>
          <label className={LABEL} htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className={FIELD}
          />
        </div>
      </div>

      <div>
        <label className={LABEL} htmlFor="topic">
          What is this about?
        </label>
        <select id="topic" name="topic" className={FIELD} defaultValue={TOPICS[0]}>
          {TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={LABEL} htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          maxLength={5000}
          className={`${FIELD} resize-y`}
          placeholder="If this is about a specific assessment, include the reference code shown at the top of the sheet (for example TFA-37M-0421)."
        />
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="rounded-sheet bg-nitisol px-5 py-2.5 text-sm text-linen-pale transition-colors hover:bg-nitisol-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p className="text-micro text-ink-faint">We reply from a real inbox, usually within two working days.</p>
      </div>

      <div aria-live="polite" className="min-h-[1.25rem]">
        {status === 'sent' && (
          <p className="text-sm text-field">Thank you — your message has been sent. We will reply by email.</p>
        )}
        {status === 'error' && (
          <p className="text-sm text-nitisol">
            {error}{' '}
            {fallback && (
              <>
                You can also email{' '}
                <a className="underline decoration-nitisol/40 underline-offset-2" href={`mailto:${fallback}`}>
                  {fallback}
                </a>
                .
              </>
            )}
          </p>
        )}
      </div>
    </form>
  )
}
