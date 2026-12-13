import { reactive } from 'vue'

export const DEFAULT_CONFIRM_TITLE = 'Are you sure?'
export const DEFAULT_CONFIRM_LABEL = 'Confirm'
export const DEFAULT_CANCEL_LABEL = 'Cancel'

export type ConfirmOptions = {
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
}

type Pending = {
  options: ConfirmOptions
  resolve: (value: boolean) => void
}

export const confirmDialog = reactive({
  open: false,
  title: DEFAULT_CONFIRM_TITLE,
  description: undefined as string | undefined,
  confirmLabel: DEFAULT_CONFIRM_LABEL,
  cancelLabel: DEFAULT_CANCEL_LABEL,
})

let pending: ((value: boolean) => void) | null = null
const queue: Pending[] = []
let acceptDismiss = false

function displayText(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

function optionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function openWith(options: ConfirmOptions, resolve: (value: boolean) => void) {
  acceptDismiss = false
  pending = resolve
  confirmDialog.title = displayText(options.title, DEFAULT_CONFIRM_TITLE)
  confirmDialog.description = optionalText(options.description)
  confirmDialog.confirmLabel = displayText(options.confirmLabel, DEFAULT_CONFIRM_LABEL)
  confirmDialog.cancelLabel = displayText(options.cancelLabel, DEFAULT_CANCEL_LABEL)
  confirmDialog.open = true
  queueMicrotask(() => {
    acceptDismiss = true
  })
}

/**
 * Open the global confirmation dialog and wait for the user's choice.
 * Resolves `true` on Confirm, `false` on Cancel or dismiss.
 * Requires `ConfirmDialogHost` to be mounted (see `App.vue`).
 *
 * @example
 * const ok = await confirm({
 *   title: 'Delete this product?',
 *   description: 'This cannot be undone.',
 *   confirmLabel: 'Delete',
 *   cancelLabel: 'Keep',
 * })
 * if (!ok) return
 */
export function confirm(options: ConfirmOptions = {}): Promise<boolean> {
  return new Promise((resolve) => {
    if (pending) {
      queue.push({ options, resolve })
      return
    }
    openWith(options, resolve)
  })
}

/** Close the current dialog and resolve its promise. Queued calls open next. */
export function settleConfirm(value: boolean): void {
  if (!pending) return
  acceptDismiss = false
  const resolve = pending
  pending = null
  confirmDialog.open = false
  resolve(value)
  const next = queue.shift()
  if (next) queueMicrotask(() => openWith(next.options, next.resolve))
}

/** Resolve `false` when the user dismisses (Cancel, Escape). Ignores the open-cycle close emit. */
export function dismissConfirm(): void {
  if (!acceptDismiss) return
  settleConfirm(false)
}

/** Drop an in-flight dialog and the queue. Used by tests. */
export function resetConfirmDialog(): void {
  pending = null
  queue.length = 0
  acceptDismiss = false
  confirmDialog.open = false
  confirmDialog.title = DEFAULT_CONFIRM_TITLE
  confirmDialog.description = undefined
  confirmDialog.confirmLabel = DEFAULT_CONFIRM_LABEL
  confirmDialog.cancelLabel = DEFAULT_CANCEL_LABEL
}
