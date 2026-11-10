import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy notice',
  description:
    'What LandIQ collects when you draw a parcel, which third-party services receive that geometry, how long data is kept, and the rights you have under the Kenya Data Protection Act 2019.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Privacy notice</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        {siteConfig.name} turns a parcel boundary into a land suitability assessment. That requires sending the
        boundary you draw to a small number of public data services. This notice explains exactly what leaves your
        browser, who receives it, and what you can ask us to do about it.
      </p>

      <h2>1. Who is responsible for your data</h2>
      <p>
        {siteConfig.name} is operated as a single-purpose assessment tool for land in {siteConfig.region}. For the
        purposes of the Kenya Data Protection Act 2019 (the &ldquo;DPA&rdquo;), {siteConfig.name} is the data
        controller for the limited data described below. You can reach us at{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>

      <h2>2. What we process</h2>
      <ul>
        <li>
          <strong>Parcel geometry.</strong> The coordinates of the boundary you draw, and a handful of sample points
          inside it. This is sent to our server so it can be forwarded to the soil and climate services described in
          section 4.
        </li>
        <li>
          <strong>Assessment results.</strong> The measured indicators, crop scores and the written interpretation,
          assembled in your browser. These are not stored on our server.
        </li>
        <li>
          <strong>Technical data.</strong> Standard server logs record the IP address, request path, timestamp and
          user agent of each request. These logs exist to keep the service running and to detect abuse.
        </li>
        <li>
          <strong>Contact details, only if you write to us.</strong> When you submit the{' '}
          <Link href="/contact">contact form</Link> we receive your name, email address and message.
        </li>
      </ul>
      <p>
        We do not require an account, we do not set advertising cookies, and we do not run third-party analytics or
        session recording. There is no cookie banner because there are no non-essential cookies to consent to.
      </p>

      <h2>3. Why we process it, and on what basis</h2>
      <p>
        Parcel geometry is processed to deliver the assessment you asked for. Under section 30 of the DPA our basis is
        the performance of the service you requested, together with our legitimate interest in operating a reliable,
        abuse-resistant tool. Contact messages are processed on the basis of your consent, which you give by pressing
        send, and on our legitimate interest in answering you. Server logs rely on our legitimate interest in security
        and resilience.
      </p>

      <h2>4. Who receives the data</h2>
      <ul>
        <li>
          <strong>ISRIC SoilGrids</strong> ({' '}
          <a href="https://www.isric.org" rel="noreferrer" target="_blank">
            isric.org
          </a>{' '}
          ) receives the five sample coordinates to return soil properties. SoilGrids is a global public dataset; the
          coordinates are not linked to you.
        </li>
        <li>
          <strong>Open-Meteo</strong> ({' '}
          <a href="https://open-meteo.com" rel="noreferrer" target="_blank">
            open-meteo.com
          </a>{' '}
          ) receives the parcel centroid to return elevation and ten years of reanalysis climate data.
        </li>
        <li>
          <strong>Esri</strong> receives map tile requests for the basemap you view, as with any web map.
        </li>
        <li>
          <strong>DeepSeek</strong> receives the measured indicators — never your raw boundary — when the written
          interpretation is generated. That request is made through our server; your IP address is not forwarded to
          the model provider.
        </li>
        <li>
          <strong>Supabase</strong>, when configured, stores rounded soil and climate results so repeated assessments
          of the same grid cell are faster, and keeps a per-IP hourly counter that limits how many interpretations a
          single address can request.
        </li>
      </ul>
      <p>
        We do not sell data, share it with advertisers, or use it to train models of our own. Some of the services
        above are hosted outside Kenya, which means your data may be transferred internationally; we rely on the
        safeguards described in section 9.
      </p>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>Server request logs: 30 days, then deleted.</li>
        <li>
          Cached soil and climate results: up to 180 days, keyed by a rounded coordinate grid cell rather than by you.
        </li>
        <li>Per-IP rate-limit counters: two hours.</li>
        <li>Contact messages: until your question is resolved, and no longer than 24 months.</li>
      </ul>
      <p>The assessment itself is generated in your browser and is not stored server-side.</p>

      <h2>6. The written interpretation</h2>
      <p>
        The narrative that accompanies your results is written by a language model from the measured values above it.
        Treat it as interpretation, not as a substitute for a field visit. It is generated on request, is not retained
        after the response is streamed, and it should never be read as a guarantee of yield, profitability or
        agronomic outcome.
      </p>

      <h2>7. Your rights</h2>
      <p>Under the DPA you may ask us to:</p>
      <ul>
        <li>confirm what personal data we hold about you and give you a copy;</li>
        <li>correct anything inaccurate;</li>
        <li>delete data we no longer have a lawful reason to keep;</li>
        <li>restrict or object to processing based on legitimate interest;</li>
        <li>withdraw consent for contact messages at any time.</li>
      </ul>
      <p>
        Write to <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> and we will respond within
        30 days. If you are not satisfied, you may complain to the Office of the Data Protection Commissioner (Kenya)
        at{' '}
        <a href="https://www.odpc.go.ke" rel="noreferrer" target="_blank">
          odpc.go.ke
        </a>
        .
      </p>

      <h2>8. Security</h2>
      <p>
        Traffic is encrypted in transit. Server-side credentials are held as environment variables rather than in the
        repository, and the optional cache is restricted to the service role with row-level security enabled and no
        public policies. No system is perfect: if you believe your data has been compromised, contact us and we will
        investigate.
      </p>

      <h2>9. International transfers</h2>
      <p>
        Where a service listed in section 4 processes data outside Kenya, we rely on the provider&rsquo;s contractual
        data-protection terms and on the fact that the data involved — a boundary outline and coarse modelled soil and
        climate values — carries no direct identifier beyond a transient IP address.
      </p>

      <h2>10. Children</h2>
      <p>
        {siteConfig.name} is a professional land-evaluation tool. It is not directed at children, and we do not
        knowingly process data relating to anyone under 18.
      </p>

      <h2>11. Changes to this notice</h2>
      <p>
        If the way we handle data changes, we will update this page and change the date at the top. Material changes
        will be described on this page rather than made silently.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about this notice, or a request under section 7, can be sent through the{' '}
        <Link href="/contact">contact form</Link> or by email to{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>
    </div>
  )
}
