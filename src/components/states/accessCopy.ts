export const accessCopy = {
  forbidden: {
    kind: 'forbidden' as const,
    eyebrow: '403 · Access denied',
    title: 'You cannot open this area',
    description: 'Your current role does not include this capability. No protected resource data is displayed.',
  },
  notFound: {
    kind: 'not-found' as const,
    eyebrow: '404',
    title: 'This page cannot be found',
    description: 'The address may be invalid, expired, or no longer available.',
  },
  sessionExpired: {
    kind: 'session-expired' as const,
    title: 'Session expired',
    description: 'Log in again to continue safely.',
  },
  conflict: {
    kind: 'conflict' as const,
    eyebrow: 'DATA CHANGED',
    title: 'Your changes conflict',
    description: 'Stock or resource state changed since this page loaded. Refresh before submitting again.',
  },
  loadFailed: {
    kind: 'load-failed' as const,
    title: 'Unable to load this page',
    description: 'Your existing data was not changed.',
  },
} as const

/** Map API `VERSION_CONFLICT` to DATA CHANGED copy. */
export function copyForErrorCode(code: string, status?: number) {
  if (code === 'VERSION_CONFLICT' || status === 409) return accessCopy.conflict
  if (status === 401 || code === 'UNAUTHENTICATED') return accessCopy.sessionExpired
  if (status === 403 || code === 'FORBIDDEN') return accessCopy.forbidden
  if (status === 404) return accessCopy.notFound
  return accessCopy.loadFailed
}
