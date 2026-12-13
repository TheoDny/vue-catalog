<script setup lang="ts">
import type { CategoryNode } from '@/api/storefront'
import { RiArrowDownSLine, RiArrowRightSLine } from '@remixicon/vue'

defineProps<{
  nodes: CategoryNode[]
  selected: string[]
  depth?: number
  expanded: Set<string>
}>()

const emit = defineEmits<{
  toggleSelect: [slug: string]
  toggleExpand: [slug: string]
}>()
</script>

<template>
  <ul class="space-y-1">
    <li v-for="node in nodes" :key="node.id">
      <div class="flex items-center gap-0.5" :style="{ paddingLeft: `${(depth ?? 0) * 12}px` }">
        <button
          v-if="node.children?.length"
          class="grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-card"
          type="button"
          :aria-expanded="expanded.has(node.slug)"
          :aria-label="expanded.has(node.slug) ? `Collapse ${node.name}` : `Expand ${node.name}`"
          @click="emit('toggleExpand', node.slug)"
        >
          <RiArrowDownSLine v-if="expanded.has(node.slug)" class="size-3.5" />
          <RiArrowRightSLine v-else class="size-3.5" />
        </button>
        <span v-else class="size-6 shrink-0" />
        <button
          type="button"
          class="min-w-0 flex-1 rounded-md px-2 py-1.5 text-left text-xs transition-colors"
          :aria-pressed="selected.includes(node.slug)"
          :class="selected.includes(node.slug) ? 'bg-card font-bold ring-1 ring-border' : 'hover:bg-card/60'"
          @click="emit('toggleSelect', node.slug)"
        >
          {{ node.name }}
        </button>
      </div>
      <CategoryTree
        v-if="node.children?.length && expanded.has(node.slug)"
        :nodes="node.children"
        :selected="selected"
        :depth="(depth ?? 0) + 1"
        :expanded="expanded"
        @toggle-select="emit('toggleSelect', $event)"
        @toggle-expand="emit('toggleExpand', $event)"
      />
    </li>
  </ul>
</template>
