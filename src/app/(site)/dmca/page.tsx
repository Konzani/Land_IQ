import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Copyright and DMCA',
  description:
    'What a user owns when an assessment is generated, how to report copyright infringement, the counter-notice process, and the repeat-infringer policy at Terrafact.',
  alternates: { canonical: '/dmca' },
}

export default function DmcaPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Copyright and DMCA</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        This page sets out who owns what, how to report infringement and how a report is handled. It covers the
        {siteConfig.name} service and the assessments it produces.
      </p>

      <h2>1. What the user owns</h2>
      <p>
        The user owns the boundary drawn and the assessment generated from it: the indicator tables, the crop screen, the
        written interpretation and the downloaded PDF. That output may be used, published, adapted and commercialised
        without permission from us and without payment to us.
      </p>
      <p>
        The assessment is generated in the browser and is not stored on our servers, so no copy of a parcel or report is
        held.
      </p>

      <h2>2. What Alethevis owns</h2>
      <p>
        The {siteConfig.name} name, wordmark, interface, source code and curated crop catalogue are the property of
        Alethevis or are used under licence. The service may not be presented as another's product, resold under another
        brand, or its interface copied wholesale into a competing product.
      </p>

      <h2>3. Data credits</h2>
      <p>
        The service is built on public environmental datasets and licensed map imagery. Required attribution and licence
        terms are displayed in the map, in the site footer and in the footer of every downloaded report. Some licences
        require attribution to travel with the data; where a report is published, those lines should be retained.
      </p>

      <h2>4. Machine-generated content</h2>
      <p>
        The prose sections of a report are produced by a language model from deterministic measurements. They are not
        written by a named author and carry no warranty of accuracy beyond the figures they describe. When a report is
        quoted, the measured indicators should be quoted; the interpretation is commentary on them.
      </p>

      <h2>5. Reporting infringement</h2>
      <p>
        Notices that substantially follow 17 U.S.C. § 512(c)(3), or section 35 of the Kenyan Copyright Act 2001, are
        acted on. A notice should be sent to{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> with the subject line
        &ldquo;DMCA notice&rdquo;, and should include:
      </p>
      <ul>
        <li>the physical or electronic signature of the complainant;</li>
        <li>identification of the copyrighted work said to have been infringed;</li>
        <li>
          the exact location of the material said to be infringing, specific enough for it to be found, either as a URL
          or as a screenshot with the URL visible;
        </li>
        <li>name, address, telephone number and email address of the complainant;</li>
        <li>
          a statement of good-faith belief that the use is not authorised by the copyright owner, its agent or the law;
        </li>
        <li>
          a statement, under penalty of perjury, that the information is accurate and that the complainant is the
          copyright owner or is authorised to act for them.
        </li>
      </ul>
      <p>
        Incomplete notices may be returned. Knowingly material misrepresentations in a notice can expose the sender to
        liability for damages.
      </p>

      <h2>6. Counter-notification</h2>
      <p>
        Where material has been removed and the removal is believed to be a mistake, a counter-notification may be sent
        to the same address. It should include a signature, identification of the removed material and its previous
        location, a statement under penalty of perjury of a good-faith belief that the removal resulted from error or
        misidentification, and contact details together with consent to the jurisdiction of a competent court.
      </p>

      <h2>7. Designated agent</h2>
      <p>
        Notices should be directed to the operator of {siteConfig.name} at{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>. A complete notice is acknowledged
        within two working days and acted on, or rejected, within ten.
      </p>

      <h2>8. Repeat infringement</h2>
      <p>
        No user-uploaded content is hosted, so there is no ordinary repeat-infringer list to maintain. Where the service
        is used to republish protected material, that client is blocked; where the same source is reported repeatedly,
        its access is terminated.
      </p>

      <h2>9. Questions</h2>
      <p>
        Questions about reuse should be sent through the <Link href="/contact">contact form</Link> before publishing.
      </p>
    </div>
  )
}
