/**
 * Toggle one or more combobox values into a multi-select filter.
 * When every `values` entry is already selected, they are removed; otherwise the missing ones are added.
 */
export function toggleFilterValues(selected: string[], values: string[]): string[] {
  const unique = [...new Set(values.filter(Boolean))]
  if (!unique.length) return selected
  const allSelected = unique.every((value) => selected.includes(value))
  if (allSelected) return selected.filter((value) => !unique.includes(value))
  return [...selected, ...unique.filter((value) => !selected.includes(value))]
}

/** True when every listed value is currently selected in the filter. */
export function filterValuesSelected(selected: string[], values: string[]): boolean {
  const unique = [...new Set(values.filter(Boolean))]
  return unique.length > 0 && unique.every((value) => selected.includes(value))
}

/**
 * Toggle a single-select filter (select / tab).
 * Clicking the current value restores `unset`.
 */
export function toggleExclusiveValue<T>(current: T, value: T, unset: T): T {
  return current === value ? unset : value
}
