import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { confirm, resetConfirmDialog } from '@/lib/confirm'
import ConfirmDialog from './ConfirmDialog.vue'
import ConfirmDialogHost from './ConfirmDialogHost.vue'

afterEach(() => {
  resetConfirmDialog()
  document.body.innerHTML = ''
})

function buttonByLabel(label: string) {
  return [...document.body.querySelectorAll('button')].find((el) => el.textContent?.includes(label))
}

describe('ConfirmDialog', () => {
  it('uses a default title and omits the description element when none is given', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: { open: true },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.body.textContent).toContain('Are you sure?')
    expect(document.body.querySelector('[data-slot="alert-dialog-description"]')).toBeNull()
    expect(document.body.textContent).toContain('Cancel')
    expect(document.body.textContent).toContain('Confirm')
    wrapper.unmount()
  })

  it('renders a description and replacement button labels when provided', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: {
        open: true,
        title: 'Delete this product?',
        description: 'This cannot be undone.',
        confirmLabel: 'Delete',
        cancelLabel: 'Keep',
      },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.body.textContent).toContain('Delete this product?')
    expect(document.body.querySelector('[data-slot="alert-dialog-description"]')?.textContent).toContain(
      'This cannot be undone.',
    )
    expect(document.body.textContent).toContain('Delete')
    expect(document.body.textContent).toContain('Keep')
    wrapper.unmount()
  })
})

describe('confirm()', () => {
  it('resolves true on Confirm and false on Cancel', async () => {
    const host = mount(ConfirmDialogHost, { attachTo: document.body })
    const confirmed = confirm({ title: 'Proceed?' })
    await nextTick()
    await Promise.resolve()
    buttonByLabel('Confirm')?.click()
    await expect(confirmed).resolves.toBe(true)

    const cancelled = confirm({ title: 'Abort?' })
    await nextTick()
    await Promise.resolve()
    buttonByLabel('Cancel')?.click()
    await expect(cancelled).resolves.toBe(false)
    host.unmount()
  })
})
