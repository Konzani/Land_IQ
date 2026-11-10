/**
 * Single source of truth for public site metadata: canonical URL, contact
 * address and navigation. Everything here is read at request/build time on the
 * server, apart from the two NEXT_PUBLIC values that the contact form links to.
 */

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000'

export const siteConfig = {
  name: 'LandIQ',
  tagline: 'Land suitability assessment',
  description:
    'Draw a parcel boundary and get a measured soil, terrain and climate profile with a ranked crop suitability assessment, downloadable as a report.',
  url: rawUrl.replace(/\/+$/, ''),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'hello@landiq.app',
  region: 'Kenya',
  updated: '10 November 2026',
} as const

export const siteNav = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/contact', label: 'Contact' },
  { href: '/dmca', label: 'DMCA' },
] as const

export function absoluteUrl(path = '/'): string {
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`
}
