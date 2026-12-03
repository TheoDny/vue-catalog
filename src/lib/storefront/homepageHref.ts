const FALLBACK_HREF = '/catalog'

/** Manager carousel href: internal path only, catalog uses query not `/catalog/{slug}`. */
export function isValidHomepageHref(href: string): boolean {
  const value = href.trim()
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('#') || value.includes('\\')) return false
  let decoded = value
  try {
    decoded = decodeURIComponent(value)
  } catch {
    return false
  }
  if (decoded.startsWith('//') || decoded.includes('\\') || decoded.includes(':')) return false
  if (/^\/catalog\/[^?]+/.test(decoded)) return false
  return true
}

/** Internal path for storefront links, or `/catalog` when the API value is unsafe. */
export function homepageSafeHref(href: string | undefined, fallback = FALLBACK_HREF): string {
  const value = href?.trim() ?? ''
  return isValidHomepageHref(value) ? value : fallback
}
