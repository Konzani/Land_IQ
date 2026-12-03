import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy notice',
  description:
    'What Terrafact processes when a parcel is drawn, which categories of service receive it, how long it is kept, and the rights available under the Kenya Data Protection Act 2019.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Privacy notice</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        {siteConfig.name} produces a land suitability assessment from a boundary drawn by the user. Producing it requires
        sending that boundary to services that hold environmental data. This notice sets out what is processed, on what
        basis, who receives it and what can be asked of us.
      </p>

      <h2>1. Controller</h2>
      <p>
        Alethevis is the data controller for the processing described here, under the Kenya Data Protection Act 2019. The
        contact address is <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>

      <h2>2. What is processed</h2>
      <ul>
        <li>
          Parcel location. The boundary drawn and the points inside it used to retrieve environmental conditions. It is
          used for the assessment requested and is not retained after the session.
        </li>
        <li>
          Assessment output. The measured indicators, crop screen and written interpretation are assembled in the
          browser. Reports are not stored on our servers.
        </li>
        <li>
          Technical data. Server logs record the IP address, request path, timestamp and browser type, for availability
          and abuse detection.
        </li>
        <li>
          Contact details. The name, email address and message submitted through the{' '}
          <Link href="/contact">contact form</Link>, where one is used.
        </li>
      </ul>
      <p>
        There are no accounts. No advertising cookies are set and no session recording is used. Aggregate, cookieless
        analytics record page views and a small number of product events, such as an assessment being completed or a
        report downloaded. Those records carry no name, email address, precise location or persistent identifier, and are
        not used to track anyone across other sites. There are no non-essential cookies, so there is no cookie banner.
      </p>

      <h2>3. Basis for processing</h2>
      <p>
        Parcel location is processed to deliver the assessment requested: the basis is performance of that service,
        together with the legitimate interest of operating a reliable and abuse-resistant tool. Contact messages rest on
        the consent given when the form is submitted. Server logs rest on the legitimate interest of security and
        availability.
      </p>

      <h2>4. Recipients</h2>
      <p>Data is shared only in the following categories, and only as far as needed:</p>
      <ul>
        <li>
          Environmental data providers, specialising in soil, terrain and climate, which receive the coordinates needed to
          return conditions for the parcel.
        </li>
        <li>A map tile provider, which receives standard tile requests as the map is used.</li>
        <li>
          A place-name lookup service, which receives the parcel centroid so that the report can name the country and
          nearest town.
        </li>
        <li>
          An AI model provider, which receives the measured indicators when an interpretation is requested, but not the
          boundary.
        </li>
        <li>An analytics provider, which receives aggregate, cookieless page and event counts.</li>
        <li>
          A hosting provider and, where enabled, a managed database provider used to cache derived data and to apply a
          fair-use limit.
        </li>
      </ul>
      <p>
        Personal data is not sold, shared with advertisers, or used to train models of our own. A current list of
        processors can be requested at the address above.
      </p>

      <h2>5. Retention</h2>
      <ul>
        <li>Request logs: 30 days.</li>
        <li>Derived environmental data cached to speed repeat requests: up to six months.</li>
        <li>Per-address request counters: two hours.</li>
        <li>Contact messages: until resolved, and no longer than 24 months.</li>
      </ul>
      <p>Assessments are not stored server-side.</p>

      <h2>6. The written interpretation</h2>
      <p>
        The narrative accompanying the results is written by a language model from the measured values above it. It is
        interpretation, not a substitute for a field visit. It is generated on request, is not retained after delivery,
        and is not a guarantee of yield, profitability or agronomic outcome. The{' '}
        <Link href="/methodology">method note</Link> describes how the assessment is produced and what it cannot tell
        you.
      </p>

      <h2>7. Rights</h2>
      <p>Under the Data Protection Act 2019, a person may ask us to:</p>
      <ul>
        <li>confirm what personal data is held and provide a copy;</li>
        <li>correct anything inaccurate;</li>
        <li>delete data that is no longer held on a lawful basis;</li>
        <li>restrict or object to processing based on legitimate interest;</li>
        <li>withdraw consent for contact messages at any time.</li>
      </ul>
      <p>
        Requests should be sent to <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>. We
        respond within 30 days. A complaint may also be made to the Office of the Data Protection Commissioner (Kenya)
        at{' '}
        <a href="https://www.odpc.go.ke" rel="noreferrer" target="_blank">
          odpc.go.ke
        </a>
        .
      </p>

      <h2>8. Security</h2>
      <p>
        Data is encrypted in transit, access to production credentials is restricted, and systems are kept patched. No
        service can guarantee perfect security. If a compromise is suspected, contact us and it will be investigated.
      </p>

      <h2>9. International transfers</h2>
      <p>
        Some providers listed in section 4 operate outside Kenya. Where that is the case, their contractual
        data-protection terms apply. The data involved — a boundary outline, coarse environmental values, a transient IP
        address — carries no direct identifier of a person.
      </p>

      <h2>10. Children</h2>
      <p>
        {siteConfig.name} is a professional land-evaluation tool, not a service directed at children. Data relating to
        anyone under 18 is not knowingly processed.
      </p>

      <h2>11. Changes</h2>
      <p>
        If data handling changes, this page and its date will be updated. Material changes are described here rather than
        made silently.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about this notice, or a request under section 7, may be sent through the{' '}
        <Link href="/contact">contact form</Link> or by email to{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>
    </div>
  )
}
