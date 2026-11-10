import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Copyright and DMCA',
  description:
    'How to report copyright infringement on LandIQ, what you own when you generate an assessment, the licences behind our soil, climate and imagery data, and our repeat-infringer policy.',
  alternates: { canonical: '/dmca' },
}

export default function DmcaPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Copyright and DMCA</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        {siteConfig.name} produces an assessment from data it does not own and from nothing you upload. This page sets
        out who owns what, how to report infringement, and how we respond.
      </p>

      <h2>1. What you own</h2>
      <p>
        You own the boundary you draw and the assessment you generate with it — the indicator tables, the crop
        ranking, the written interpretation and the PDF you download. You may use, publish, adapt and commercialise
        that output without permission from us or payment to us.
      </p>
      <p>
        The assessment is generated in your browser and is not stored on our servers, so we hold no copy of your
        parcel or your report.
      </p>

      <h2>2. What we own</h2>
      <p>
        The {siteConfig.name} name, wordmark, interface, source code and the structure of this site are our property or
        are used under licence. You may not present the service as your own, resell access under another brand, or
        copy the interface wholesale into a competing product. Quoting a result with attribution is always fine.
      </p>

      <h2>3. Third-party data and attribution</h2>
      <ul>
        <li>
          <strong>Soil</strong> — ISRIC SoilGrids v2.0, licensed CC BY 4.0. Source:{' '}
          <a href="https://soilgrids.org" rel="noreferrer" target="_blank">
            soilgrids.org
          </a>
          .
        </li>
        <li>
          <strong>Climate</strong> — ERA5 reanalysis delivered by Open-Meteo, licensed CC BY 4.0. Source:{' '}
          <a href="https://open-meteo.com" rel="noreferrer" target="_blank">
            open-meteo.com
          </a>
          .
        </li>
        <li>
          <strong>Imagery</strong> — Esri World Imagery and the World Boundaries and Places reference layer, used under
          Esri&rsquo;s terms of use and shown with in-map attribution.
        </li>
        <li>
          <strong>Elevation</strong> — Open-Meteo&rsquo;s elevation service, derived from the Copernicus DEM.
        </li>
      </ul>
      <p>
        Attribution lines are rendered in the map, in the PDF footer and in this page&rsquo;s footer. If you reproduce a
        report publicly, keep those lines intact.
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
        We respond to notices that substantially follow 17 U.S.C. § 512(c)(3) or section 35 of the Kenyan Copyright Act
        2001. Send your notice to <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> with the
        subject line <strong>&ldquo;DMCA notice&rdquo;</strong>, and include:
      </p>
      <ul>
        <li>your physical or electronic signature;</li>
        <li>identification of the copyrighted work you say has been infringed;</li>
        <li>
          the exact URL (or a screenshot with the URL visible) of the material you say is infringing, specific enough
          for us to locate it;
        </li>
        <li>your name, address, telephone number and email address;</li>
        <li>
          a statement that you have a good-faith belief the use is not authorised by the copyright owner, its agent or
          the law;
        </li>
        <li>
          a statement, under penalty of perjury, that the information in the notice is accurate and that you are the
          copyright owner or are authorised to act for them.
        </li>
      </ul>
      <p>
        Incomplete notices may be returned. Knowingly material misrepresentations in a notice can expose the sender to
        liability for damages.
      </p>

      <h2>6. Counter-notification</h2>
      <p>
        If your material was removed and you believe that was a mistake, send a counter-notification to the same
        address including your signature, identification of the removed material and its previous location, a statement
        under penalty of perjury that you have a good-faith belief the removal was the result of error or
        misidentification, and your contact details and consent to the jurisdiction of a competent court.
      </p>

      <h2>7. Designated agent</h2>
      <p>
        Notices should be directed to the operator of {siteConfig.name} at{' '}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>. We aim to acknowledge a complete
        notice within two working days and to act on or reject it within ten.
      </p>

      <h2>8. Repeat infringement</h2>
      <p>
        We do not host user-uploaded content, so there is no repeat-infringer list to maintain in the usual sense. If
        an account or automated client is used to republish protected material through the service, we will block that
        client. Where we are notified of repeated infringement by the same source, we terminate access.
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
