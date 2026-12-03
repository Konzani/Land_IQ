/**
 * Single source of truth for public site metadata: canonical URL, contact
 * address, company and navigation.
 *
 * The production origin and inbox are compiled-in defaults so a deployment works
 * before anyone remembers to set environment variables. A stale value pointing
 * at a retired domain is ignored rather than published, because a canonical URL
 * on a dead host is worse than no override at all.
 */

const DEFAULT_ORIGIN = 'https://terrafact.alethevis.org'
const DEFAULT_INBOX = 'contact@alethevis.org'
const RETIRED_HOSTS = (process.env.LEGACY_HOSTS?.trim() || 'landiq.geodesia.online')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)
const RETIRED_MAIL_DOMAIN = '@geodesia.online'

function resolveOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return DEFAULT_ORIGIN
  try {
    const url = new URL(raw)
    if (RETIRED_HOSTS.includes(url.hostname)) return DEFAULT_ORIGIN
    return raw.replace(/\/+$/, '')
  } catch {
    return DEFAULT_ORIGIN
  }
}

function resolveInbox(): string {
  const raw = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim()
  if (!raw) return DEFAULT_INBOX
  if (raw.toLowerCase().endsWith(RETIRED_MAIL_DOMAIN)) return DEFAULT_INBOX
  return raw
}

export const siteConfig = {
  name: 'Terrafact',
  company: 'Alethevis',
  companyUrl: 'https://www.alethevis.org',
  tagline: 'Land suitability assessment',
  description:
    'Draw a parcel boundary and get a measured soil, terrain and climate profile with a ranked crop suitability assessment, downloadable as a report.',
  url: resolveOrigin(),
  contactEmail: resolveInbox(),
  region: 'Kenya',
  version: '0.5.0',
  updated: '3 December 2026',
} as const

export const siteNav = [
  { href: '/methodology', label: 'Methodology' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/dmca', label: 'DMCA' },
  { href: '/contact', label: 'Contact' },
] as const

export function absoluteUrl(path = '/'): string {
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`
}
