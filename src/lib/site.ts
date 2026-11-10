/**
 * Single source of truth for public site metadata: canonical URL, contact
 * address and navigation. Everything here is read at request/build time on the
 * server, apart from the two NEXT_PUBLIC values that the contact form links to.
 *
 * The production origin and inbox are the defaults so a deployment works before
 * anyone remembers to set environment variables; both can be overridden for
 * staging or local previews.
 */

const DEFAULT_ORIGIN = 'https://landiq.geodesia.online'
const DEFAULT_INBOX = 'landiq@geodesia.online'

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_ORIGIN

export const siteConfig = {
  name: 'LandIQ',
  tagline: 'Land suitability assessment',
  description:
    'Draw a parcel boundary and get a measured soil, terrain and climate profile with a ranked crop suitability assessment, downloadable as a report.',
  url: rawUrl.replace(/\/+$/, ''),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || DEFAULT_INBOX,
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
