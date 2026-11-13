import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy notice',
  description:
    'What Terrafact processes when you draw a parcel, who receives it, how long it is kept, and the rights you have under the Kenya Data Protection Act 2019.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Privacy notice</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        {siteConfig.name} turns a parcel boundary into a land suitability assessment. To do that, the boundary you
        draw has to leave your browser and be sent to the services that hold environmental data. This notice explains
        what is processed, why, who receives it, and what you can ask us to do about it.
      </p>

      <h2>1. Who is responsible for your data</h2>
      <p>
        {siteConfig.name} is the data controller for the limited processing described here, under the Kenya Data
        Protection Act 2019 (the &ldquo;DPA&rdquo;). Our contact address is{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>

      <h2>2. What we process</h2>
      <ul>
        <li>
          <strong>Parcel location.</strong> The boundary you draw and the points inside it used to look up
          environmental conditions for that land. It is used for the assessment you requested and is not retained
          after your session.
        </li>
        <li>
          <strong>Assessment output.</strong> The measured indicators, crop ranking and written interpretation are
          assembled in your browser. We do not store your report.
        </li>
        <li>
          <strong>Technical data.</strong> Our servers record standard request information — IP address, path,
          timestamp and browser type — to keep the service available and to detect abuse.
        </li>
        <li>
          <strong>Contact details, only if you contact us.</strong> The name, email address and message you submit
          through the <Link href="/contact">contact form</Link>.
        </li>
      </ul>
      <p>
        There are no accounts, no advertising cookies and no session recording. We use cookieless, aggregate analytics:
        page views and a small number of product events, such as &ldquo;an assessment completed&rdquo; or &ldquo;a report
        was downloaded&rdquo;. Those records carry no name, email, precise location or persistent identifier, and they
        are not used to track you across other sites. Because nothing is stored on your device, there is no cookie
        banner to accept.
      </p>

      <h2>3. Why we process it, and on what basis</h2>
      <p>
        Parcel location is processed to deliver the assessment you asked for: our basis is the performance of that
        service, together with our legitimate interest in running a reliable, abuse-resistant tool. Contact messages
        rest on the consent you give by pressing send. Server logs rest on our legitimate interest in security and
        availability.
      </p>

      <h2>4. Who receives it</h2>
      <p>We share the minimum necessary, and only in these categories:</p>
      <ul>
        <li>
          <strong>Environmental data providers</strong> — specialists in soil, terrain and climate data, which receive
          only the coordinates needed to return conditions for your land.
        </li>
        <li>
          <strong>A map tile provider</strong> — receives standard map-tile requests as you pan and zoom, as with any
          web map.
        </li>
        <li>
          <strong>A place-name lookup service</strong> — receives the parcel centroid so the report can name the
          country and nearest town. It receives coordinates only.
        </li>
        <li>
          <strong>An AI model provider</strong> — receives the measured indicators when a written interpretation is
          requested. It does not receive your raw boundary.
        </li>
        <li>
          <strong>An analytics provider</strong> — receives aggregate, cookieless page-view and event counts. No
          identifiers, no cross-site tracking, no data about your parcel.
        </li>
        <li>
          <strong>Our hosting provider</strong>, and — where enabled — <strong>a managed database provider</strong>{' '}
          used to cache derived data and to apply a fair-use limit on interpretation requests.
        </li>
      </ul>
      <p>
        We do not sell personal data, share it with advertisers, or use it to train models of our own. A current list
        of our processors can be requested at the address in section 1.
      </p>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>Request logs: 30 days.</li>
        <li>Derived environmental data cached to speed up repeat requests: up to six months.</li>
        <li>Per-address request counters: two hours.</li>
        <li>Contact messages: until resolved, and no longer than 24 months.</li>
      </ul>
      <p>Your assessment itself is not stored server-side.</p>

      <h2>6. The written interpretation</h2>
      <p>
        The narrative that accompanies your results is written by a language model from the measured values above it.
        Treat it as interpretation, not as a substitute for a field visit. It is generated on request, is not retained
        after the response is delivered, and is not a guarantee of yield, profitability or agronomic outcome. How the
        assessment is produced, and what it cannot tell you, is set out in the{' '}
        <Link href="/methodology">methodology note</Link>.
      </p>

      <h2>7. Your rights</h2>
      <p>Under the DPA you may ask us to:</p>
      <ul>
        <li>confirm what personal data we hold about you and provide a copy;</li>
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
        Data is encrypted in transit, access to production credentials is restricted, and our systems are kept
        patched. No service can promise perfect security; if you believe your data has been compromised, contact us
        and we will investigate and tell you what we find.
      </p>

      <h2>9. International transfers</h2>
      <p>
        Some of the providers in section 4 operate outside Kenya. Where that is the case we rely on their contractual
        data-protection terms. The data involved — a boundary outline, coarse environmental values and a transient IP
        address — carries no direct identifier of you as a person.
      </p>

      <h2>10. Children</h2>
      <p>
        {siteConfig.name} is a professional land-evaluation tool, not a service directed at children, and we do not
        knowingly process data relating to anyone under 18.
      </p>

      <h2>11. Changes to this notice</h2>
      <p>
        If the way we handle data changes, we will update this page and the date at the top. Material changes will be
        described here rather than made silently.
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
