import Link from 'next/link'
import type { ReactNode } from 'react'
import Logo from '@/components/Logo'
import { siteConfig, siteNav } from '@/lib/site'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas text-linen">
      <header className="border-b border-white/10">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-baseline gap-3 text-linen-pale">
            <Logo labelClassName="font-sheet text-lg" markClassName="h-6 w-6" />
            <span className="hidden text-micro uppercase tracking-[0.16em] text-linen/40 sm:inline">
              {siteConfig.tagline}
            </span>
          </Link>
          <nav aria-label="Site" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-micro uppercase tracking-[0.14em]">
            <Link href="/" className="text-linen/60 transition-colors hover:text-linen-pale">
              Open the map
            </Link>
            {siteNav.map((item) => (
              <Link key={item.href} href={item.href} className="text-linen/60 transition-colors hover:text-linen-pale">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <article className="sheet-surface rounded-sheet px-6 py-9 shadow-sheet sm:px-10 sm:py-12">{children}</article>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 text-micro leading-relaxed text-linen/45 sm:px-8">
          <p className="max-w-[74ch]">
            Interpretations are written by a language model from the measured values in your assessment. Treat them as
            interpretation, not as a substitute for a field visit.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p>
              © {new Date().getFullYear()} {siteConfig.company} · {siteConfig.name}
            </p>
            <nav aria-label="Legal" className="flex gap-4">
              {siteNav.map((item) => (
                <Link key={item.href} href={item.href} className="transition-colors hover:text-linen-pale">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="mt-4 max-w-[74ch]">
            {siteConfig.name} is a product of{' '}
            <a href={siteConfig.companyUrl} className="transition-colors hover:text-linen-pale" rel="noreferrer">
              {siteConfig.company}
            </a>
            .
          </p>
          <p className="mt-4 max-w-[74ch] text-linen/30">
            Environmental data and imagery are used under their publishers&rsquo; licences and credited in the map, in
            the indicator tables and in the footer of every downloaded report.
          </p>
        </div>
      </footer>
    </div>
  )
}
