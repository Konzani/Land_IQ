import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'
import ContactForm from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Report an inaccurate assessment, ask about a downloaded report, make a privacy request, or ask how Terrafact measures soil, terrain and climate.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Contact</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Contact</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        Questions about a specific parcel, corrections, and privacy requests all reach the same place. The form below is
        read by a person.
      </p>

      <ContactForm fallbackEmail={siteConfig.contactEmail} />

      <h2>Reporting a result that looks wrong</h2>
      <p>The following details are usually enough to trace an assessment:</p>
      <ul>
        <li>
          the reference code at the top right of the results sheet, in the form{' '}
          <code className="rounded-[2px] bg-ink/5 px-1 py-0.5 text-[0.8em]">TFA-37M-0421</code>;
        </li>
        <li>the date of the assessment, or when the boundary was drawn;</li>
        <li>which indicator appears wrong: soil, terrain, climate, the crop screen or the interpretation;</li>
        <li>the expected value, and what it is based on.</li>
      </ul>
      <p>
        Environmental values come from public global datasets rather than from samples taken on the land. They are
        modelled surfaces at a coarse scale, so a difference from local observation may reflect the data rather than an
        error. Where the data cannot answer the question, the gap is labelled rather than filled with an estimate.
      </p>

      <h2>About the written interpretation</h2>
      <p>
        The narrative is written by a language model from the measured values. It is interpretation, not a substitute for
        a field visit.
      </p>
      <p>
        The scores in the tables are deterministic: they come from a fixed engine that compares measured values with
        published crop requirement ranges. The prose is generated from those same values on our server and can misjudge
        tone or emphasis even where the figures are right. The figures are the evidence. The{' '}
        <Link href="/methodology">method note</Link> describes the approach in full.
      </p>

      <h2>Privacy and data requests</h2>
      <p>
        Select a privacy or data request in the form and state what is needed: a copy of what is held, a correction or a
        deletion. The <Link href="/privacy">privacy notice</Link> describes what is retained and for how long.
      </p>

      <h2>Response times</h2>
      <p>
        We aim to answer within two working days, East Africa Time. Messages about an assessment that cannot be traced
        receive a reply asking for the reference code.
      </p>

      <h2>Direct email</h2>
      <p>
        If the form is unavailable, write to{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> with the same details.
      </p>
    </div>
  )
}
