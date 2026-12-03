import { NextResponse, type NextRequest } from 'next/server'
import { siteConfig } from '@/lib/site'

/**
 * Requests that still arrive on a retired host are redirected to the canonical
 * origin, permanently, so old links and any residual search index entries land on
 * the current site instead of a dead domain.
 */
const RETIRED_HOSTS = (process.env.LEGACY_HOSTS?.trim() || 'landiq.geodesia.online')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

const canonicalHost = new URL(siteConfig.url).hostname

export function middleware(request: NextRequest) {
  const host = request.headers.get('host')?.split(':')[0]?.toLowerCase()
  if (host && RETIRED_HOSTS.includes(host) && host !== canonicalHost) {
    const url = request.nextUrl.clone()
    url.protocol = 'https:'
    url.host = canonicalHost
    return NextResponse.redirect(url, 308)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|icon.svg|robots.txt|sitemap.xml).*)'],
}
