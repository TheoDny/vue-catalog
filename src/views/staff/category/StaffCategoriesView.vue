<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffCategories, staffMutate } from '@/api/staff'
import StaffCategoryTreeNode from '@/components/staff/StaffCategoryTreeNode.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffNum, staffRows, staffStr, staffVersion, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
    canDeleteCategory,
    categoryMeta,
    categoryPath,
    findCategoryByName,
} from '@/lib/staff/category/staffCategoryTree'
import { canWriteStaffCatalog } from '@/lib/staff/_shared/staffNav'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { computed, ref } from 'vue'

const session = useSessionStore()
const query = useReactiveQuery({ queryKey: ['staff-categories'], queryFn: getStaffCategories })
const canWrite = computed(() => canWriteStaffCatalog(session.me?.role))
const error = ref<string | null>(null)
const selectedId = ref('')
const creating = ref<{ parentId: string; depth: number } | null>(null)
const editName = ref('')
const editDescription = ref('')
const editVersion = ref(0)

const roots = computed(() => staffRows(query.data?.items))

const selectedPath = computed(() => (selectedId.value ? categoryPath(roots.value, selectedId.value) : []))
const selectedNode = computed(() => selectedPath.value.at(-1))
const panelDepth = computed(() => creating.value?.depth ?? Math.max(selectedPath.value.length - 1, 0))
const panelMeta = computed(() => categoryMeta(panelDepth.value))
const panelPath = computed(() => {
  if (creating.value) {
    return creating.value.parentId ? categoryPath(roots.value, creating.value.parentId) : []
  }
  return selectedPath.value
})
const ancestors = computed(() => (creating.value ? panelPath.value : panelPath.value.slice(0, -1)))
const currentLabel = computed(() => {
  if (creating.value) return `New ${panelMeta.value.noun}`
  return staffStr(selectedNode.value, 'name')
})
const productCount = computed(() => staffNum(selectedNode.value, 'productCount'))
const deleteBlocked = computed(() => !selectedNode.value || !canDeleteCategory(selectedNode.value))
const showPanel = computed(() => Boolean(creating.value || selectedNode.value))
const descriptionLength = computed(() => editDescription.value.slice(0, 32).length)

function selectNode(node: StaffRow): void {
  creating.value = null
  error.value = null
  selectedId.value = staffStr(node, 'id')
  editName.value = staffStr(node, 'name', '')
  const description = staffStr(node, 'description', '')
  editDescription.value = description === '—' ? '' : description
  editVersion.value = staffVersion(node)
}

function beginCreate(parentId: string, depth: number): void {
  if (depth > 2) {
    error.value = 'A fourth level is not allowed.'
    return
  }
  error.value = null
  selectedId.value = ''
  creating.value = { parentId, depth }
  editName.value = ''
  editDescription.value = ''
}

async function saveNode(): Promise<void> {
  error.value = null
  const name = editName.value.trim()
  if (!name) {
    error.value = 'Name is required.'
    return
  }
  const description = editDescription.value.slice(0, 32)
  try {
    if (creating.value) {
      await staffMutate('/staff/categories', 'POST', {
        parentId: creating.value.parentId || undefined,
        name,
        description,
      })
      toastSuccess(
        creating.value.depth <= 0
          ? 'top-category-created'
          : creating.value.depth >= 2
            ? 'leaf-created'
            : 'category-created',
      )
      const parentId = creating.value.parentId
      creating.value = null
      await query.refetch()
      const created = findCategoryByName(staffRows(query.data?.items), parentId, name)
      if (created) selectNode(created)
      return
    }
    await staffMutate(`/staff/categories/${selectedId.value}`, 'PATCH', {
      name,
      description,
      version: editVersion.value,
    })
    toastSuccess('category-updated')
    await query.refetch()
    const updated = categoryPath(staffRows(query.data?.items), selectedId.value).at(-1)
    if (updated) selectNode(updated)
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to save category.'
    toastFailure(cause, error.value)
  }
}

async function removeSelected(): Promise<void> {
  error.value = null
  const node = selectedNode.value
  if (!node) return
  if (!canDeleteCategory(node)) {
    error.value = 'Delete is disabled while children or products exist.'
    return
  }
  try {
    await staffMutate(`/staff/categories/${staffStr(node, 'id')}`, 'DELETE')
    selectedId.value = ''
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to delete category.'
    toastFailure(cause, error.value)
  }
}
</script>

<template>
  <StaffResourceView title="Categories" subtitle="Manage all three levels; every node has an optional 0–32 character description" :loading="query.isPending">
    <section class="rounded-lg border bg-card p-7">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-xl font-bold">Category hierarchy</h2>
        <Button v-if="canWrite" class="h-10.5 min-w-47.5 font-medium" type="button" @click="beginCreate('', 0)">
          Add top category
        </Button>
      </div>
      <p v-if="error" class="mt-3 text-sm text-destructive">{{ error }}</p>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border bg-[#f7f8f7] px-5 py-3">
        <div class="flex flex-wrap items-center gap-3 text-xs font-bold">
          <span class="rounded-full bg-[#d9eee6] px-3 py-1 text-primary">LEVEL 1 · TOP</span>
          <span class="text-lg text-muted-foreground">›</span>
          <span class="rounded-full bg-[#eaf2ff] px-3 py-1 text-[#185fa5]">LEVEL 2 · CATEGORY</span>
          <span class="text-lg text-muted-foreground">›</span>
          <span class="rounded-full bg-[#f4e7ef] px-3 py-1 text-[#8a3f67]">LEVEL 3 · LEAF</span>
        </div>
        <div class="text-right">
          <p class="text-xs font-bold">Products can only belong to leaves</p>
          <p class="mt-1 text-xs text-muted-foreground">Indentation shows parents · descriptions are editable per node.</p>
        </div>
      </div>
      <div class="mt-5 flex flex-col items-start gap-6 lg:flex-row">
        <div class="min-h-130 min-w-0 flex-1 space-y-1 overflow-auto rounded-md border bg-[#fafbfa] p-4">
          <StaffCategoryTreeNode
            v-for="node in roots"
            :key="staffStr(node, 'id')"
            :node="node"
            :depth="0"
            :selected-id="selectedId"
            :can-write="canWrite"
            @select="selectNode"
            @add-child="beginCreate"
          />
          <p v-if="!roots.length" class="px-2 py-8 text-center text-sm text-muted-foreground">No categories yet.</p>
        </div>
        <aside class="w-full shrink-0 rounded-md border px-6 py-5 lg:w-74.5">
          <h2 class="text-lg font-bold">Edit selected node</h2>
          <template v-if="showPanel">
            <span class="mt-3 inline-flex h-6.5 items-center justify-center rounded-full px-3 text-[10px] font-bold" :class="panelMeta.badgeClass">
              {{ panelMeta.badge }}
            </span>
            <p class="mt-4 text-xs font-bold text-muted-foreground">FULL PARENT PATH</p>
            <p v-if="ancestors.length" class="mt-2 text-xs">
              <template v-for="(node, index) in ancestors" :key="staffStr(node, 'id')">
                <span v-if="index"> <span class="text-muted-foreground">›</span> </span>{{ staffStr(node, 'name') }}
              </template>
            </p>
            <p class="mt-1 text-xs font-bold text-primary">› {{ currentLabel }}</p>
            <form class="mt-3 border-t pt-4" @submit.prevent="saveNode">
              <Label class="text-[10px] font-bold text-muted-foreground">NAME <span class="text-destructive">*</span></Label>
              <Input v-model="editName" class="mt-2 h-10.5 rounded-[7px]" :disabled="!canWrite" required />
              <div class="mt-3 flex justify-between">
                <Label class="text-[10px] font-bold text-muted-foreground">DESCRIPTION · OPTIONAL</Label>
                <span class="text-[10px] text-[#718078]">{{ descriptionLength }} / 32</span>
              </div>
              <Input
                v-model="editDescription"
                class="mt-2 h-10.5 rounded-[7px] text-xs"
                maxlength="32"
                placeholder="Add a short description"
                :disabled="!canWrite"
              />
              <p class="mt-2 text-[10px] text-muted-foreground">Name and description are editable on every level.</p>
              <p v-if="!creating && panelDepth >= 2" class="mt-4 text-xs font-bold">{{ productCount }} assigned products</p>
              <p class="mt-1 text-[10px] text-muted-foreground">Only leaves accept products. Delete is blocked while children or products remain.</p>
              <Button v-if="canWrite" class="mt-4 h-10 w-full font-bold" type="submit">Save node</Button>
              <Button
                v-if="canWrite && !creating"
                class="mt-3 h-10 w-full font-bold disabled:bg-[#eef1ef] disabled:text-muted-foreground disabled:opacity-100"
                type="button"
                variant="secondary"
                :disabled="deleteBlocked"
                @click="removeSelected"
              >
                {{ deleteBlocked ? `Delete ${panelMeta.noun} · blocked` : `Delete ${panelMeta.noun}` }}
              </Button>
            </form>
          </template>
          <p v-else class="mt-4 text-sm text-muted-foreground">Select a node in the tree to edit its name and description.</p>
        </aside>
      </div>
    </section>
  </StaffResourceView>
</template>

<style scoped>
:deep(.tree-kids) {
  margin-left: 18px;
  padding-left: 22px;
  border-left: 2px solid #9fb7ad;
}
:deep(.tree-kids > .tree-node) {
  position: relative;
}
:deep(.tree-kids > .tree-node + .tree-node) {
  margin-top: 4px;
}
:deep(.tree-kids > .tree-node::before) {
  content: '';
  position: absolute;
  left: -22px;
  top: 15px;
  width: 22px;
  height: 2px;
  background: #9fb7ad;
}
:deep(.tree-kids-l2) {
  border-left-color: #b6c4d8;
}
:deep(.tree-kids-l2 > .tree-node::before) {
  background: #b6c4d8;
}
</style>
