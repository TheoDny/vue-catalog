/** Manager carousel href: internal path only, catalog uses query not `/catalog/{slug}`. */
export function isValidHomepageHref(href: string): boolean {
  const value = href.trim()
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('://') || value.startsWith('#')) return false
  if (/^\/catalog\/[^?]+/.test(value)) return false
  return true
}
