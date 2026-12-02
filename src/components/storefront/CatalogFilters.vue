<script setup lang="ts">
import type { CategoryNode } from '@/api/storefront'
import CategoryTree from '@/components/storefront/CategoryTree.vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  parsePriceBound,
  setListChecked,
  toggleListValue,
  type CatalogFilterDraft,
} from '@/lib/storefront/catalogQuery'
import { findCategoryPath } from '@/lib/storefront/categoryTree'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  nodes: CategoryNode[]
  brands: string[]
  priceError: string | null
}>()

const draft = defineModel<CatalogFilterDraft>({ required: true })

const emit = defineEmits<{
  apply: [prices: { priceMin?: number; priceMax?: number }]
  clear: []
}>()

const expanded = ref(new Set<string>())
const priceMinDraft = ref('')
const priceMaxDraft = ref('')

watch(
  () => [draft.value.priceMin, draft.value.priceMax] as const,
  ([min, max]) => {
    priceMinDraft.value = min === undefined ? '' : String(min)
    priceMaxDraft.value = max === undefined ? '' : String(max)
  },
  { immediate: true },
)

watch(
  () => [props.nodes, draft.value.category] as const,
  () => {
    const next = new Set(expanded.value)
    for (const slug of draft.value.category) {
      for (const node of findCategoryPath(props.nodes, slug)) {
        if (node.children?.length) next.add(node.slug)
      }
    }
    expanded.value = next
  },
  { immediate: true },
)

const allProductsActive = computed(() => !draft.value.category.length)

function toggleExpand(slug: string): void {
  const next = new Set(expanded.value)
  if (next.has(slug)) next.delete(slug)
  else next.add(slug)
  expanded.value = next
}

function setBrand(brand: string, checked: boolean): void {
  draft.value = { ...draft.value, brand: setListChecked(draft.value.brand, brand, checked) }
}

function apply(): void {
  emit('apply', {
    priceMin: parsePriceBound(priceMinDraft.value),
    priceMax: parsePriceBound(priceMaxDraft.value),
  })
}
</script>

<template>
  <div>
    <h2 class="text-lg font-bold">Categories</h2>
    <button
      class="mt-3 text-xs font-bold"
      :class="allProductsActive ? 'text-foreground' : 'text-muted-foreground'"
      type="button"
      @click="draft = { ...draft, category: [] }"
    >
      All products
    </button>
    <div class="mt-3 rounded-md bg-soft p-3">
      <CategoryTree
        :nodes="nodes"
        :selected="draft.category"
        :expanded="expanded"
        @toggle-select="draft = { ...draft, category: toggleListValue(draft.category, $event) }"
        @toggle-expand="toggleExpand"
      />
    </div>
    <Separator class="my-4" />
    <h3 class="text-sm font-bold">Brand</h3>
    <div class="mt-2 max-h-42 overflow-auto rounded-md border p-2">
      <p v-if="!brands.length" class="py-1 text-xs text-muted-foreground">No brands on this page</p>
      <label v-for="brand in brands" :key="brand" class="flex items-center gap-2 py-1 text-xs font-normal">
        <Checkbox
          :model-value="draft.brand.includes(brand)"
          @update:model-value="setBrand(brand, $event === true)"
        />
        {{ brand }}
      </label>
    </div>
    <h3 class="mt-4 text-sm font-bold">Availability</h3>
    <label class="mt-2 flex items-center gap-2 text-xs font-normal">
      <Checkbox
        :model-value="draft.availability === 'IN_STOCK'"
        @update:model-value="draft = { ...draft, availability: $event === true ? 'IN_STOCK' : undefined }"
      />
      In stock
    </label>
    <p class="mt-2 text-[10px] text-muted-foreground">
      One choice only. Out-of-stock products stay listed unless this filter is on.
    </p>
    <Separator class="my-4" />
    <h3 class="text-sm font-bold">Price</h3>
    <div class="mt-2 flex gap-3">
      <Input v-model="priceMinDraft" type="number" placeholder="Min €" class="h-8.5 text-xs" />
      <Input v-model="priceMaxDraft" type="number" placeholder="Max €" class="h-8.5 text-xs" />
    </div>
    <p v-if="priceError" class="mt-1 text-sm text-destructive">{{ priceError }}</p>
    <Button class="mt-4 w-full" variant="ink" size="pill" type="button" @click="apply">
      Apply filters
    </Button>
    <Button class="mt-2 w-full" variant="outline" size="pill" type="button" @click="emit('clear')">
      Clear all filters
    </Button>
    <p class="mt-2 text-[10px] text-muted-foreground">Filters apply when you click Apply filters. Clear keeps the search term.</p>
  </div>
</template>
