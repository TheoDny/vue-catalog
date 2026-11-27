import { describe, expect, it } from 'vitest'
import { sanitizeDescriptionHtml } from '@/lib/productHtml'

describe('sanitizeDescriptionHtml', () => {
  it('keeps descriptionHtml as HTML tags rather than escaped text', () => {
    const html = sanitizeDescriptionHtml('<p>Hello <strong>world</strong></p><script>x</script>')
    expect(html).toContain('<p>')
    expect(html).toContain('<strong>')
    expect(html).not.toContain('<script>')
  })
})
