<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord';
import { canAddCategoryChild, categoryChildren, categoryMeta } from '@/lib/staff/category/staffCategoryTree';
import { computed } from 'vue';

defineOptions({ name: 'StaffCategoryTreeNode' })

const props = defineProps<{
  node: StaffRow
  depth: number
  selectedId: string
  canWrite: boolean
}>()

const emit = defineEmits<{
  select: [node: StaffRow, depth: number]
  addChild: [parentId: string, childDepth: number]
}>()

const id = computed(() => staffStr(props.node, 'id'))
const children = computed(() => categoryChildren(props.node))
const meta = computed(() => categoryMeta(props.depth))
const selected = computed(() => id.value === props.selectedId)
const description = computed(() => {
  const value = staffStr(props.node, 'description', '')
  return value === '—' ? '' : value
})

function onAdd(event: Event): void {
  event.stopPropagation()
  emit('addChild', id.value, props.depth + 1)
}
</script>

<template>
  <div class="tree-node">
    <div
      role="button"
      tabindex="0"
      class="flex w-full cursor-pointer items-center justify-between gap-3 px-4 text-left font-bold"
      :class="[meta.rowClass, selected ? 'ring-2 ring-primary/40' : '']"
      @click="emit('select', node, depth)"
      @keydown.enter.prevent="emit('select', node, depth)"
    >
      <span class="min-w-0 truncate">
        <span v-if="children.length || depth < 2" class="mr-1 font-bold">⌄</span>
        {{ staffStr(node, 'name') }}
        <span v-if="description" class="ml-3 text-[10px] font-normal text-[#44665a]">{{ description }}</span>
      </span>
      <span class="flex shrink-0 items-center gap-3">
        <span v-if="depth >= 2" class="text-xs font-bold text-muted-foreground">
          {{ staffNum(node, 'productCount') }} products
        </span>
        <Button
          v-else-if="canWrite && canAddCategoryChild(depth) && meta.addLabel"
          variant="ghost"
          size="sm"
          type="button"
          class="h-auto px-0 text-xs font-bold hover:bg-transparent"
          :class="meta.addClass"
          @click="onAdd"
        >
          {{ meta.addLabel }}
        </Button>
      </span>
    </div>
    <div v-if="children.length" class="tree-kids mt-1" :class="meta.kidsClass">
      <StaffCategoryTreeNode
        v-for="child in children"
        :key="staffStr(child, 'id')"
        :node="child"
        :depth="depth + 1"
        :selected-id="selectedId"
        :can-write="canWrite"
        @select="(item, childDepth) => emit('select', item, childDepth)"
        @add-child="(parentId, childDepth) => emit('addChild', parentId, childDepth)"
      />
    </div>
  </div>
</template>
