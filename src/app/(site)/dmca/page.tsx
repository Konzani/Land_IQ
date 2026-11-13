import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Copyright and DMCA',
  description:
    'What you own when you generate a Terrafact assessment, how to report copyright infringement, our counter-notice process and repeat-infringer policy.',
  alternates: { canonical: '/dmca' },
}

export default function DmcaPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Copyright and DMCA</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        This page sets out who owns what, how to report infringement, and how we respond. It covers the Terrafact
        service and the reports it produces.
      </p>

      <h2>1. What you own</h2>
      <p>
        You own the boundary you draw and the assessment you generate with it — the indicator tables, the crop
        ranking, the written interpretation and the PDF you download. You may use, publish, adapt and commercialise
        that output without permission from us and without payment to us. Quoting a result with attribution is always
        welcome.
      </p>
      <p>
        The assessment is generated in your browser and is not stored on our servers, so we hold no copy of your
        parcel or your report.
      </p>

      <h2>2. What we own</h2>
      <p>
        The {siteConfig.name} name, wordmark, interface and source code are our property or are used under licence.
        You may not present the service as your own, resell access under another brand, or copy the interface
        wholesale into a competing product.
      </p>

      <h2>3. Data credits</h2>
      <p>
        {siteConfig.name} is built on public environmental datasets and third-party map imagery. The required
        attribution and licence terms are displayed in the map, in the site footer and in the footer of every
        downloaded report. Some of these licences require the attribution to travel with the data, so if you publish
        a report, please keep those lines intact.
      </p>

      <h2>4. Machine-generated content</h2>
      <p className="notice">
        Written by a language model from the measured values above. Treat it as interpretation, not as a substitute for
        a field visit.
      </p>
      <p>
        The prose sections of a report are produced by a language model from deterministic measurements. They are not
        written by a named author and carry no warranty of accuracy beyond the numbers they describe. When you quote a
        report, quote the measured indicators; the interpretation is commentary on them.
      </p>

      <h2>5. Reporting copyright infringement</h2>
      <p>
        We respond to notices that substantially follow 17 U.S.C. § 512(c)(3) or section 35 of the Kenyan Copyright
        Act 2001. Send your notice to <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> with
        the subject line <strong>&ldquo;DMCA notice&rdquo;</strong>, and include:
      </p>
      <ul>
        <li>your physical or electronic signature;</li>
        <li>identification of the copyrighted work you say has been infringed;</li>
        <li>
          the exact location (URL, or a screenshot with the URL visible) of the material you say is infringing,
          specific enough for us to find it;
        </li>
        <li>your name, address, telephone number and email address;</li>
        <li>
          a statement that you have a good-faith belief the use is not authorised by the copyright owner, its agent or
          the law;
        </li>
        <li>
          a statement, under penalty of perjury, that the information in the notice is accurate and that you are the
          copyright owner or are authorised to act on their behalf.
        </li>
      </ul>
      <p>
        Incomplete notices may be returned. Knowingly material misrepresentations in a notice can expose the sender to
        liability for damages.
      </p>

      <h2>6. Counter-notification</h2>
      <p>
        If material was removed and you believe that was a mistake, send a counter-notification to the same address
        including your signature, identification of the removed material and its previous location, a statement under
        penalty of perjury that you have a good-faith belief the removal resulted from error or misidentification, and
        your contact details together with consent to the jurisdiction of a competent court.
      </p>

      <h2>7. Designated agent</h2>
      <p>
        Notices should be directed to the operator of {siteConfig.name} at{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>. We aim to acknowledge a complete
        notice within two working days and to act on or reject it within ten.
      </p>

      <h2>8. Repeat infringement</h2>
      <p>
        We do not host user-uploaded content, so there is no ordinary repeat-infringer list to maintain. Where the
        service is used to republish protected material, we block that client; where the same source is reported
        repeatedly, we terminate its access.
      </p>

      <h2>9. Questions</h2>
      <p>
        If you are unsure whether a planned reuse is permitted, ask through the{' '}
        <Link href="/contact">contact form</Link> before publishing. We would rather grant permission than issue a
        notice.
      </p>
    </div>
  )
}
