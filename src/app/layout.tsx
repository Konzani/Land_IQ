import type { Metadata, Viewport } from 'next'
import { Fraunces, Public_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { absoluteUrl, siteConfig } from '@/lib/site'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
})

const publicSans = Public_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-public-sans',
})

const title = `${siteConfig.name} — ${siteConfig.tagline.toLowerCase()} for any parcel`

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: title,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    'land suitability',
    'crop suitability',
    'parcel assessment',
    'soil analysis',
    'climate normals',
    'agronomy',
    'Kenya agriculture',
    'farmland evaluation',
  ],
  authors: [{ name: siteConfig.company, url: siteConfig.companyUrl }],
  creator: siteConfig.company,
  publisher: siteConfig.company,
  alternates: { canonical: '/' },
  category: 'agriculture',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    locale: 'en_KE',
  },
  twitter: {
    card: 'summary',
    title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
}

export const viewport: Viewport = {
  themeColor: '#14150F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteConfig.companyUrl}/#organization`,
      name: siteConfig.company,
      url: siteConfig.companyUrl,
      email: siteConfig.contactEmail,
      description: siteConfig.description,
    },
    {
      '@type': 'WebApplication',
      '@id': absoluteUrl('/#app'),
      name: siteConfig.name,
      url: siteConfig.url,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: siteConfig.description,
      publisher: { '@id': `${siteConfig.companyUrl}/#organization` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [
        'Parcel boundary drawing on satellite imagery',
        'Soil, terrain and climate indicators for the drawn area',
        'Ranked crop suitability scoring with limiting factors',
        'Machine-written interpretation grounded in measured values',
        'Downloadable PDF assessment',
      ],
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${publicSans.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
        <script
          type="application/ld+json"
          // Structured data is a static object; escaping < keeps it safe inline.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}
