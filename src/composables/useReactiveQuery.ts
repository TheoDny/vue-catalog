import { useQuery } from '@tanstack/vue-query'
import { reactive } from 'vue'

/**
 * Vue Query v5 returns a plain object of refs. Templates do not unwrap nested
 * refs, so `query.isPending` stays truthy and `query.data?.items` never lists.
 * Wrapping with `reactive()` exposes booleans and payload fields directly
 * (no `.value` on result fields in script either).
 *
 * Pass `placeholderData: keepPreviousData` on list screens whose query key
 * changes with search or filters, so `isPending` stays false and the previous
 * rows remain until the next page arrives.
 */
export function useReactiveQuery<TData>(options: {
  queryKey: unknown
  queryFn: () => Promise<TData>
  enabled?: unknown
  retry?: unknown
  placeholderData?: unknown
}) {
  return reactive(useQuery(options as never)) as {
    data: TData | undefined
    isPending: boolean
    isFetching: boolean
    isError: boolean
    refetch: () => Promise<unknown>
  }
}
