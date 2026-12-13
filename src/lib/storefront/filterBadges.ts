/** Truncate a combobox badge label to `max` characters. */
export function truncateLabel(label: string, max = 10): string {
  const value = label.trim()
  if (value.length <= max) return value
  return `${value.slice(0, max)}…`
}

/** First `maxVisible` truncated labels, plus how many extras to show as “N more”. */
export function visibleFilterBadges(labels: string[], maxVisible = 4): { shown: string[]; more: number } {
  return {
    shown: labels.slice(0, maxVisible).map((label) => truncateLabel(label)),
    more: Math.max(0, labels.length - maxVisible),
  }
}
