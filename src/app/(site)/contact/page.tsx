import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'
import ContactForm from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Report an inaccurate assessment, ask about a report you downloaded, make a privacy request, or ask how Terrafact measures soil, terrain and climate.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Contact</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Talk to us about an assessment</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        We answer questions about specific parcels, correct data problems, and take privacy requests. The form below
        reaches a person, not a ticket robot — the more context you give, the faster we can help.
      </p>

      <ContactForm fallbackEmail={siteConfig.contactEmail} />

      <h2>If a result looks wrong</h2>
      <p>Include as much of the following as you can, and we can usually trace the assessment from it:</p>
      <ul>
        <li>
          <strong>The reference code</strong> at the top right of the results sheet — it looks like{' '}
          <code className="rounded-[2px] bg-ink/5 px-1 py-0.5 text-[0.8em]">TFA-37M-0421</code>.
        </li>
        <li>The date of the assessment, or roughly when you drew the boundary.</li>
        <li>Which indicator looks wrong — soil, terrain, climate, the crop ranking, or the written interpretation.</li>
        <li>What you expected instead, and where that expectation comes from (a lab test, an extension officer, a yield record).</li>
      </ul>
      <p>
        Our environmental values come from public global datasets rather than from samples taken on your land. They are
        modelled surfaces at a coarse scale, so a difference between our figures and your own observations may reflect
        the data rather than an error. When the data cannot answer the question being asked, we say so and leave the
        gap labelled rather than inventing a value.
      </p>

      <h2>About the written interpretation</h2>
      <p className="notice">
        Written by a language model from the measured values above. Treat it as interpretation, not as a substitute for
        a field visit.
      </p>
      <p>
        The scores in the tables are deterministic: they come from a fixed scoring engine that compares measured values
        with published crop requirement ranges. The prose that follows them is generated on our server by a language
        model, from those same measured values, and can be wrong in tone or emphasis even when the numbers are right.
        The numbers, not the prose, are the evidence.
      </p>

      <h2>Privacy and data requests</h2>
      <p>
        Choose <strong>Privacy or data request</strong> in the form and tell us what you need — a copy of what we hold,
        a correction, or a deletion. Our{' '}
        <Link href="/privacy">privacy notice</Link> explains what is retained and for how long.
      </p>

      <h2>Response times</h2>
      <p>
        We aim to answer within two working days, East Africa Time. Messages about an assessment we cannot trace will
        get a shorter reply asking for the reference code rather than a guess.
      </p>

      <h2>Direct email</h2>
      <p>
        If the form is unavailable, write to{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> and include the same details.
      </p>
    </div>
  )
}
