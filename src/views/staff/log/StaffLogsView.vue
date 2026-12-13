<script setup lang="ts">
import { getStaffLogs } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffDay, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
  LOG_ACTION_OPTIONS,
  LOG_KIND_OPTIONS,
  LOG_RESOURCE_OPTIONS,
  staffLogsQuery,
} from '@/lib/staff/log/staffLogsQuery'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { keepPreviousData } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'

const ALL = 'all' as const

const { search: q, debouncedSearch: debouncedQ, isSearching, trackFetching } = useDebouncedSearch()
const kind = ref<typeof ALL | (typeof LOG_KIND_OPTIONS)[number]>(ALL)
const action = ref<typeof ALL | (typeof LOG_ACTION_OPTIONS)[number]>(ALL)
const resourceType = ref<typeof ALL | (typeof LOG_RESOURCE_OPTIONS)[number]>(ALL)
const from = ref('')
const to = ref('')
const page = ref(1)
const expandedId = ref<string | null>(null)

const queryString = computed(() =>
  staffLogsQuery({
    q: debouncedQ.value,
    kind: kind.value === ALL ? '' : kind.value,
    action: action.value === ALL ? '' : action.value,
    resourceType: resourceType.value === ALL ? '' : resourceType.value,
    from: from.value,
    to: to.value,
    page: page.value,
  }),
)

const logs = useReactiveQuery({
  queryKey: computed(() => ['staff-logs', queryString.value]),
  queryFn: () => getStaffLogs(queryString.value),
  placeholderData: keepPreviousData,
})
trackFetching(() => logs.isFetching)

watch([debouncedQ, kind, action, resourceType, from, to], () => {
  page.value = 1
  expandedId.value = null
})

const items = computed(() => (logs.data?.items ?? []) as StaffRow[])

function kindClass(value: string): string {
  return value === 'ERROR' ? 'bg-[#fdecec] text-destructive' : 'bg-soft text-primary'
}

function stamp(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return staffDay(value)
  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} ${date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
}

function toggleRow(id: string, kindValue: string) {
  if (kindValue !== 'ERROR') return
  expandedId.value = expandedId.value === id ? null : id
}

function actionLabel(value: string): string {
  return value.replaceAll('_', ' ')
}
</script>

<template>
  <StaffResourceView
    title="Logs"
    subtitle="Append-only audit of business actions and unhandled server errors"
    :loading="logs.isPending && !logs.data"
  >
    <div class="flex flex-wrap items-center gap-3 rounded-md border bg-card p-3">
      <div class="relative w-72 max-w-full">
        <Input
          v-model="q"
          class="h-9 w-full rounded-md bg-page pr-9"
          placeholder="Search actor email…"
          :aria-busy="isSearching"
        />
        <SearchBusyIcon
          v-if="isSearching"
          class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <Select v-model="kind">
        <SelectTrigger class="h-9 min-w-32 rounded-md bg-page">
          <SelectValue placeholder="All kinds" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All kinds</SelectItem>
            <SelectItem v-for="option in LOG_KIND_OPTIONS" :key="option" :value="option">{{ option }}</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="action">
        <SelectTrigger class="h-9 min-w-48 rounded-md bg-page">
          <SelectValue placeholder="All actions" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All actions</SelectItem>
            <SelectItem v-for="option in LOG_ACTION_OPTIONS" :key="option" :value="option">{{ actionLabel(option) }}</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="resourceType">
        <SelectTrigger class="h-9 min-w-40 rounded-md bg-page">
          <SelectValue placeholder="All resources" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All resources</SelectItem>
            <SelectItem v-for="option in LOG_RESOURCE_OPTIONS" :key="option" :value="option">{{ option }}</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Input v-model="from" type="date" class="h-9 w-36 rounded-md bg-page" aria-label="From date" />
      <Input v-model="to" type="date" class="h-9 w-36 rounded-md bg-page" aria-label="To date" />
    </div>

    <EmptyState
      v-if="logs.data && items.length === 0"
      class="mt-5"
      :title="emptyCopy.applicationLogs.title"
      :description="emptyCopy.applicationLogs.description"
    />

    <div v-else class="mt-5 overflow-x-auto rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow class="h-12 bg-page text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <TableHead>When</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Resource</TableHead>
            <TableHead>Summary</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-for="item in items" :key="staffStr(item, 'id')">
            <TableRow
              :class="item.kind === 'ERROR' ? 'cursor-pointer' : undefined"
              @click="toggleRow(staffStr(item, 'id'), staffStr(item, 'kind'))"
            >
              <TableCell class="whitespace-nowrap text-xs text-muted-foreground">{{ stamp(item.createdAt) }}</TableCell>
              <TableCell>
                <span class="inline-flex h-7 items-center rounded-full px-3 text-xs font-bold" :class="kindClass(staffStr(item, 'kind'))">
                  {{ staffStr(item, 'kind') }}
                </span>
              </TableCell>
              <TableCell class="text-xs">
                <p class="font-bold">{{ staffStr(item, 'actorKind') }}</p>
                <p class="text-muted-foreground">{{ staffStr(item, 'actorEmail') }}</p>
              </TableCell>
              <TableCell class="text-xs font-bold">{{ actionLabel(staffStr(item, 'action')) }}</TableCell>
              <TableCell class="text-xs">
                {{ staffStr(item, 'resourceType') }}
                <span v-if="item.resourceId" class="block text-[10px] text-muted-foreground">{{ staffStr(item, 'resourceId') }}</span>
              </TableCell>
              <TableCell class="max-w-80 text-xs">{{ staffStr(item, 'summary') }}</TableCell>
            </TableRow>
            <TableRow v-if="expandedId === staffStr(item, 'id') && item.kind === 'ERROR'">
              <TableCell colspan="6" class="bg-page">
                <p class="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  {{ staffStr(item, 'httpMethod') }} {{ staffStr(item, 'httpPath') }}
                  <span v-if="item.httpStatus"> · {{ item.httpStatus }}</span>
                  <span v-if="item.errorCode"> · {{ item.errorCode }}</span>
                </p>
                <pre class="mt-2 max-h-80 overflow-auto whitespace-pre-wrap text-[11px] leading-5 text-ink">{{
                  staffStr(item, 'stackTrace', 'No stack trace.')
                }}</pre>
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <div v-if="(logs.data?.pageCount ?? 1) > 1" class="mt-4 flex gap-2">
      <Button variant="outline" type="button" :disabled="page <= 1" @click="page -= 1">Previous</Button>
      <Button variant="outline" type="button" :disabled="page >= (logs.data?.pageCount ?? 1)" @click="page += 1">Next</Button>
    </div>
  </StaffResourceView>
</template>
