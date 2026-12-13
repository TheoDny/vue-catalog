import { describe, expect, it } from 'vitest'
import { toolbarKeys } from './toolbarShortcut'

describe('toolbarKeys', () => {
  it('maps Mod to Ctrl or Command depending on the platform', () => {
    const [mod, letter] = toolbarKeys('Mod', 'B')
    expect(mod === 'Ctrl' || mod === '⌘').toBe(true)
    expect(letter).toBe('B')
  })
})
