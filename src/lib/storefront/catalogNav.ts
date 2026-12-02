/** Search submit goes to catalog page 1. */
export function catalogSearchLocation(q: string) {
  const trimmed = q.trim()
  return trimmed ? { path: '/catalog', query: { q: trimmed, page: '1' } } : { path: '/catalog', query: { page: '1' } }
}

export function catalogCategoryLocation(slug: string) {
  return { path: '/catalog', query: { category: slug, page: '1' } }
}
