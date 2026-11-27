const ALLOWED = /^(p|h[1-6]|strong|em|b|i|ul|ol|li|a|br)$/i

/** Render TipTap HTML; keep allowed tags only. */
export function sanitizeDescriptionHtml(html: string): string {
  return html.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tag: string) => {
    if (!ALLOWED.test(tag)) return ''
    return match
  })
}
