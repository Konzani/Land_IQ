import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of use',
  description:
    'The terms that apply to using Terrafact: what the service is, acceptable use, ownership of your reports, data sources, fair-use limits and liability.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">Last updated {siteConfig.updated}</p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Terms of use</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        These terms apply when you use {siteConfig.name}. By using the service you accept them. They are written to be
        read, not to hide behind.
      </p>

      <h2>1. What the service is</h2>
      <p>
        {siteConfig.name} produces a desktop land suitability assessment from a boundary you draw. It combines public
        environmental datasets with a deterministic crop screen and a written interpretation. It is an information tool.
        It is not a land survey, a soil test, a valuation, a legal opinion, or professional agronomic advice, and it does
        not replace a site visit by a qualified person.
      </p>

      <h2>2. No warranty, and no guarantee of outcome</h2>
      <p>
        The service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We work to keep the data and the
        method sound, but we do not warrant that any figure is accurate for your specific land, that a dataset is
        complete, or that a crop ranked suitable will perform. Suitability classes describe physical fit against
        published requirements; they say nothing about yield, price or profit. Decisions you take on the strength of an
        assessment are your own.
      </p>

      <h2>3. Acceptable use</h2>
      <ul>
        <li>Do not use the service to break the law, to misrepresent land to a buyer or regulator, or to produce reports you present as a licensed survey.</li>
        <li>Do not scrape, automate or resell access, or work around the fair-use limits.</li>
        <li>Do not attempt to disrupt the service or probe it for vulnerabilities without asking us first.</li>
      </ul>

      <h2>4. Fair use</h2>
      <p>
        Drawing and measuring are free. The written interpretation is limited per address and across the service to
        protect the operating budget, and the current limits are shown in the response when you reach one. We may adjust
        them as the service develops. Limits are not a licence to evade; we may block clients that do.
      </p>

      <h2>5. What you own, and what we own</h2>
      <p>
        You own the boundary you draw, the assessment you generate and the report you download, and you may use them
        commercially. The {siteConfig.name} name, interface, source code and the curated crop catalogue remain our
        property or are used under licence; they may not be copied wholesale into a competing product. Data attribution
        requirements travel with the underlying datasets and are shown in the map, the footer and the report.
      </p>

      <h2>6. Third-party data</h2>
      <p>
        The assessment depends on public and commercial datasets we do not control. Where a source is unavailable the
        tool labels the gap rather than inventing a value, and a cached earlier reading may be used and marked as such.
        Data licences and attributions are listed in the site footer and in{' '}
        <Link href="/dmca">Copyright and DMCA</Link>.
      </p>

      <h2>7. Availability and changes</h2>
      <p>
        The service is in active development. Features, data sources and limits may change, and the service may be
        unavailable while we deploy. Material changes to the method are reflected in the engine version printed on every
        assessment.
      </p>

      <h2>8. Liability</h2>
      <p>
        To the extent permitted by law, we are not liable for indirect or consequential loss, or for loss of profit,
        arising from use of the service or reliance on an assessment. Where liability cannot be excluded, it is limited
        to the amount you have paid us for the service in the twelve months before the claim — which, while the service
        is free to use, is nil.
      </p>

      <h2>9. Privacy</h2>
      <p>
        How data is handled is set out in the <Link href="/privacy">privacy notice</Link>.
      </p>

      <h2>10. Governing law</h2>
      <p>
        These terms are governed by the laws of Kenya, and disputes are subject to the jurisdiction of the Kenyan courts.
      </p>

      <h2>11. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>, or use
        the <Link href="/contact">contact form</Link>.
      </p>
    </div>
  )
}
