import { describe, expect, it } from 'vitest'
import {
  DESCRIPTION_PLAIN_MAX,
  descriptionPlainText,
  isDescriptionPlainLengthValid,
  sanitizeDescriptionHtml,
} from '@/lib/storefront/productHtml'

describe('sanitizeDescriptionHtml', () => {
  it('keeps descriptionHtml as HTML tags rather than escaped text', () => {
    const html = sanitizeDescriptionHtml('<p>Hello <strong>world</strong></p><script>x</script>')
    expect(html).toContain('<p>')
    expect(html).toContain('<strong>')
    expect(html).not.toContain('<script>')
  })

  it('strips event attributes and keeps only http(s) href on links', () => {
    const html = sanitizeDescriptionHtml(
      '<p onclick="alert(1)">Hi</p><a href="javascript:alert(1)">x</a><a href="https://example.com">ok</a>',
    )
    expect(html).toBe('<p>Hi</p><a>x</a><a href="https://example.com">ok</a>')
  })

  it('keeps underline, blockquote, text-align and task-list data attributes', () => {
    const html = sanitizeDescriptionHtml(
      '<p style="text-align: center; color: red">Hi</p><blockquote>Q</blockquote><u>U</u><ul data-type="taskList"><li data-type="taskItem" data-checked="true">Done</li></ul>',
    )
    expect(html).toBe(
      '<p style="text-align: center">Hi</p><blockquote>Q</blockquote><u>U</u><ul data-type="taskList"><li data-type="taskItem" data-checked="true">Done</li></ul>',
    )
  })
})

describe('descriptionPlainText', () => {
  it('counts visible text after tags are stripped', () => {
    expect(descriptionPlainText('<p>Hello <strong>world</strong></p>')).toBe('Hello world')
  })

  it('rejects empty TipTap documents and text longer than 1000', () => {
    expect(isDescriptionPlainLengthValid('<p></p>')).toBe(false)
    expect(isDescriptionPlainLengthValid('<p>ok</p>')).toBe(true)
    expect(isDescriptionPlainLengthValid(`<p>${'a'.repeat(DESCRIPTION_PLAIN_MAX)}</p>`)).toBe(true)
    expect(isDescriptionPlainLengthValid(`<p>${'a'.repeat(DESCRIPTION_PLAIN_MAX + 1)}</p>`)).toBe(false)
  })
})
