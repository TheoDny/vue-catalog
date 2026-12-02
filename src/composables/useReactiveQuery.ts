import { useQuery } from '@tanstack/vue-query'
import { reactive } from 'vue'

/**
 * Vue Query v5 returns a plain object of refs. Templates do not unwrap nested
 * refs, so `query.isPending` stays truthy and `query.data?.items` never lists.
 * Wrapping with `reactive()` exposes booleans and payload fields directly
 * (no `.value` on result fields in script either).
 */
export function useReactiveQuery<TData>(options: {
  queryKey: unknown
  queryFn: () => Promise<TData>
  enabled?: unknown
  retry?: unknown
}) {
  return reactive(useQuery(options as never)) as {
    data: TData | undefined
    isPending: boolean
    isError: boolean
    refetch: () => Promise<unknown>
  }
}
