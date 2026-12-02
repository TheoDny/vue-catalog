const ALLOWED = /^(p|h[1-6]|strong|em|b|i|u|ul|ol|li|blockquote|code|a|br)$/i
const ALIGN = /text-align:\s*(left|center|right|justify)/i

/** Spec §3.1: plain-text length after TipTap tags are stripped. */
export const DESCRIPTION_PLAIN_MAX = 1000

/**
 * Keep allowed TipTap tags only. Safe `href` on `<a>`, `text-align` on blocks,
 * and task-list `data-*` on `ul`/`li`. Used before save and on the storefront.
 */
export function sanitizeDescriptionHtml(html: string): string {
  return html.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tag: string, attrs: string) => {
    const name = String(tag).toLowerCase()
    if (!ALLOWED.test(name)) return ''
    if (match.startsWith('</')) return `</${name}>`
    if (name === 'br') return '<br>'
    if (name === 'a') {
      const href = safeHref(attrs)
      return href ? `<a href="${href}">` : '<a>'
    }
    return `<${name}${safeBlockAttrs(name, attrs)}>`
  })
}

/** Plain text of a description after sanitizing and stripping tags (1–1000 rule). */
export function descriptionPlainText(html: string): string {
  return sanitizeDescriptionHtml(html)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

/** True when sanitized plain text is between 1 and {@link DESCRIPTION_PLAIN_MAX}. */
export function isDescriptionPlainLengthValid(html: string): boolean {
  const length = descriptionPlainText(html).length
  return length >= 1 && length <= DESCRIPTION_PLAIN_MAX
}

function safeHref(attrs: string): string | null {
  const found = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i)
  const raw = (found?.[2] ?? found?.[3] ?? found?.[4] ?? '').trim()
  if (!/^https?:\/\//i.test(raw)) return null
  return raw.replace(/"/g, '')
}

function safeBlockAttrs(name: string, attrs: string): string {
  const parts: string[] = []
  const style = attrs.match(/style\s*=\s*("([^"]*)"|'([^']*)')/i)
  const align = (style?.[2] ?? style?.[3] ?? '').match(ALIGN)
  if (align) parts.push(`style="text-align: ${align[1].toLowerCase()}"`)
  if (name === 'ul' && /data-type\s*=\s*["']?taskList/i.test(attrs)) parts.push('data-type="taskList"')
  if (name === 'li' && /data-type\s*=\s*["']?taskItem/i.test(attrs)) {
    parts.push('data-type="taskItem"')
    parts.push(/data-checked\s*=\s*["']?true/i.test(attrs) ? 'data-checked="true"' : 'data-checked="false"')
  }
  return parts.length ? ` ${parts.join(' ')}` : ''
}
