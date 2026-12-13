/** Loose staff API rows: list endpoints return extra catalog fields without a shared DTO. */
export type StaffRow = Record<string, unknown>

/** Coerce a page `items` array into typed staff rows. */
export function staffRows(items: unknown[] | undefined): StaffRow[] {
  return (items ?? []) as StaffRow[]
}

/** Read a display string from a staff row. */
export function staffStr(row: StaffRow | undefined, key: string, fallback = '—'): string {
  if (!row) return fallback
  const value = row[key]
  if (value == null || value === '') return fallback
  return String(value)
}

/** Read a numeric field, defaulting to 0. */
export function staffNum(row: StaffRow | undefined, key: string): number {
  return Number(row?.[key] ?? 0)
}

/**
 * Optimistic-lock version from a staff row.
 * JPA `@Version` starts at 0, so 0 is a real value — never coerce it with `|| 1`.
 */
export function staffVersion(row: StaffRow | undefined): number {
  const value = Number(row?.version ?? 0)
  return Number.isFinite(value) ? value : 0
}

/** Read a nested list field as staff rows. */
export function staffList(row: StaffRow | undefined, key: string): StaffRow[] {
  const value = row?.[key]
  return Array.isArray(value) ? (value as StaffRow[]) : []
}

/** Count rows whose `key` matches any of the given status labels (case-insensitive). */
export function staffCountBy(rows: StaffRow[], key: string, ...values: string[]): number {
  const set = new Set(values.map((value) => value.toUpperCase()))
  return rows.filter((row) => set.has(String(row[key] ?? '').toUpperCase())).length
}

/** Format an ISO timestamp as a short English date. */
export function staffDay(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Badge classes for staff status pills, matching html-mockup.css tones. */
export function staffStatusClass(status: string): string {
  const value = status.toUpperCase()
  if (value.includes('OUT') || value.includes('REFUS') || value.includes('CANCEL') || value.includes('HIDDEN')) {
    return 'bg-[#fdecec] text-destructive'
  }
  if (
    value.includes('LOW') ||
    value.includes('SENT') ||
    value.includes('PARTIAL') ||
    value.includes('PREORDER') ||
    value.includes('TRANSIT')
  ) {
    return 'bg-[#fff1d7] text-[#a45d12]'
  }
  if (value.includes('PREPAR')) return 'bg-[#e8f0ff] text-[#185fa5]'
  return 'bg-soft text-primary'
}
