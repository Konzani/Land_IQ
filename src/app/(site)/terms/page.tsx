import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of use',
  description:
    'The terms that apply to using Terrafact: scope of the service, acceptable use, ownership of reports, data sources, fair-use limits and liability.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Terms of use</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        These terms apply to the use of {siteConfig.name}. Using the service constitutes acceptance of them.
      </p>

      <h2>1. Scope of the service</h2>
      <p>
        {siteConfig.name} produces a desktop land suitability assessment from a boundary supplied by the user. It
        combines public environmental datasets, a deterministic crop screen and a written interpretation. It is an
        information tool. It is not a land survey, a soil test, a valuation, a legal opinion or professional agronomic
        advice, and it does not replace a site visit by a qualified person.
      </p>

      <h2>2. No warranty</h2>
      <p>
        The service is provided as is and as available. No warranty is given that any figure is accurate for a
        particular parcel, that a dataset is complete, or that a crop ranked suitable will perform. Suitability classes
        describe physical fit against published requirements. They say nothing about yield, price or profit. Decisions
        taken on the strength of an assessment are the user's own.
      </p>

      <h2>3. Acceptable use</h2>
      <ul>
        <li>Do not use the service to break the law, or to misrepresent land to a buyer or a regulator.</li>
        <li>Do not present an assessment as a licensed survey or as professional advice.</li>
        <li>Do not scrape, automate or resell access, or work around the fair-use limits.</li>
        <li>Do not attempt to disrupt the service or test it for vulnerabilities without prior notice.</li>
      </ul>

      <h2>4. Fair use</h2>
      <p>
        Drawing and measuring are free. The written interpretation is limited per address and across the service to
        protect the operating budget. The current limits are stated in the response when one is reached. The limits may
        be adjusted as the service develops.
      </p>

      <h2>5. Ownership</h2>
      <p>
        The user owns the boundary drawn, the assessment generated and the report downloaded, and may use them
        commercially. The {siteConfig.name} name, interface, source code and the curated crop catalogue remain the
        property of Alethevis or are used under licence, and may not be copied wholesale into a competing product.
        Attribution requirements attached to the underlying datasets are shown in the map, the footer and the report.
      </p>

      <h2>6. Third-party data</h2>
      <p>
        The assessment depends on public and commercial datasets outside our control. Where a source is unavailable the
        tool labels the gap rather than inventing a value, and a cached earlier reading may be used and marked as such.
        Data licences and attributions are listed in the site footer and in{' '}
        <Link href="/dmca">Copyright and DMCA</Link>.
      </p>

      <h2>7. Availability and changes</h2>
      <p>
        The service is in active development. Features, data sources and limits may change, and the service may be
        unavailable during deployments. Material changes to the method are reflected in the engine version printed on
        every assessment.
      </p>

      <h2>8. Liability</h2>
      <p>
        To the extent permitted by law, Alethevis is not liable for indirect or consequential loss, or for loss of
        profit, arising from use of the service or reliance on an assessment. Where liability cannot be excluded, it is
        limited to the amount paid for the service in the twelve months before the claim, which, while the service is
        free to use, is nil.
      </p>

      <h2>9. Privacy</h2>
      <p>
        Data handling is described in the <Link href="/privacy">privacy notice</Link>.
      </p>

      <h2>10. Governing law</h2>
      <p>
        These terms are governed by the laws of Kenya, and disputes are subject to the jurisdiction of the Kenyan
        courts.
      </p>

      <h2>11. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>, or the{' '}
        <Link href="/contact">contact form</Link>.
      </p>
    </div>
  )
}
