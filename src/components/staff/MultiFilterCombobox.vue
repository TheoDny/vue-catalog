<script setup lang="ts">
/** Staff multi-select filter: shadcn-vue Combobox (`multiple`) with a string[] v-model. */
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from '@/components/ui/combobox'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
import { Separator } from '@/components/ui/separator'
import { visibleFilterBadges } from '@/lib/storefront/filterBadges'
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/vue'
import { computed } from 'vue'

export interface FilterOption {
  value: string
  label: string
  brand?: string
  imageUrl?: string
}

const props = defineProps<{
  options: FilterOption[]
  placeholder: string
}>()
/** Selected option `value`s. Mapped onto Combobox objects internally. */
const selected = defineModel<string[]>({ required: true })

const selectedItems = computed({
  get: () => props.options.filter((item) => selected.value.includes(item.value)),
  set: (items: FilterOption[]) => {
    selected.value = items.map((item) => item.value)
  },
})
const selectedLabels = computed(() => selectedItems.value.map((item) => item.label))
const badges = computed(() => visibleFilterBadges(selectedLabels.value))

function isSelected(value: string): boolean {
  return selected.value.includes(value)
}

function isProductOption(item: FilterOption): boolean {
  return Boolean(item.brand || item.imageUrl)
}
</script>

<template>
  <Combobox v-model="selectedItems" multiple by="value">
    <ComboboxAnchor as-child>
      <ComboboxTrigger as-child>
        <Button variant="outline" class="h-auto min-h-10 w-full justify-between py-1 text-left text-xs font-normal" :aria-label="placeholder">
          <span v-if="!selected.length" class="text-muted-foreground">{{ placeholder }}</span>
          <span v-else class="flex min-w-0 flex-1 flex-wrap gap-1">
            <Badge v-for="label in badges.shown" :key="label" variant="secondary" class="max-w-30 truncate">
              {{ label }}
            </Badge>
            <Badge v-if="badges.more" variant="outline">{{ badges.more }} more</Badge>
          </span>
          <RiArrowDownSLine class="text-muted-foreground" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxList align="start">
      <ComboboxInput placeholder="Search…" />
      <Separator class="my-2" />
      <ComboboxViewport>
        <ComboboxEmpty>No matches</ComboboxEmpty>
        <ComboboxGroup>
          <ComboboxItem v-for="item in options" :key="item.value" :value="item" :class="isProductOption(item) ? 'items-center py-1.5' : undefined">
            <div
              class="border-input data-[selected=true]:border-primary data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground pointer-events-none size-4 shrink-0 rounded-sm border transition-all select-none *:[svg]:opacity-0 data-[selected=true]:*:[svg]:opacity-100"
              :data-selected="isSelected(item.value)"
            >
              <RiCheckLine />
            </div>
            <StaffProductIdentity
              v-if="isProductOption(item)"
              :name="item.label"
              :brand="item.brand"
              :image-url="item.imageUrl"
            />
            <span v-else class="truncate">{{ item.label }}</span>
          </ComboboxItem>
        </ComboboxGroup>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>
