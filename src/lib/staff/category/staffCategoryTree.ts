import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Display and action copy for the three category depths (0 = top). */
export const categoryLevelMeta = [
  {
    badge: 'LEVEL 1 · TOP',
    noun: 'top category',
    addLabel: 'Add category',
    rowClass: 'min-h-9 rounded-[7px] bg-[#d9eee6] px-4 text-[14px]',
    badgeClass: 'bg-[#d9eee6] text-primary',
    addClass: 'text-primary',
    kidsClass: '',
  },
  {
    badge: 'LEVEL 2 · CATEGORY',
    noun: 'category',
    addLabel: 'Add leaf',
    rowClass: 'min-h-[30px] rounded bg-[#eaf2ff] px-4 text-sm',
    badgeClass: 'bg-[#eaf2ff] text-[#185fa5]',
    addClass: 'text-[#175cd3]',
    kidsClass: 'tree-kids-l2',
  },
  {
    badge: 'LEVEL 3 · LEAF',
    noun: 'leaf',
    addLabel: null,
    rowClass: 'min-h-[30px] rounded border border-[#e7d4df] bg-white px-4 text-xs',
    badgeClass: 'bg-[#f4e7ef] text-[#8a3f67]',
    addClass: '',
    kidsClass: '',
  },
] as const

export type CategoryLevel = 0 | 1 | 2

/** Nested `children` or `items` from a staff category row. */
export function categoryChildren(node: StaffRow): StaffRow[] {
  const children = staffList(node, 'children')
  return children.length ? children : staffList(node, 'items')
}

/** Clamp a walk depth to the three catalog levels. */
export function categoryLevel(depth: number): CategoryLevel {
  if (depth <= 0) return 0
  if (depth >= 2) return 2
  return 1
}

export function categoryMeta(depth: number) {
  return categoryLevelMeta[categoryLevel(depth)]
}

/** True when a node at `depth` (0-based) may receive a child. */
export function canAddCategoryChild(depth: number): boolean {
  return depth < 2
}

/** Delete is blocked while children or assigned products remain. */
export function canDeleteCategory(node: StaffRow): boolean {
  return categoryChildren(node).length === 0 && staffNum(node, 'productCount') <= 0
}

/** Ancestors plus the matching node, or `[]` if `id` is missing. */
export function categoryPath(roots: StaffRow[], id: string): StaffRow[] {
  if (!id) return []
  function walk(nodes: StaffRow[], acc: StaffRow[]): StaffRow[] | null {
    for (const node of nodes) {
      const next = [...acc, node]
      if (staffStr(node, 'id') === id) return next
      const found = walk(categoryChildren(node), next)
      if (found) return found
    }
    return null
  }
  return walk(roots, []) ?? []
}

/** First child under `parentId` (empty = top) whose name matches. */
export function findCategoryByName(roots: StaffRow[], parentId: string, name: string): StaffRow | undefined {
  const siblings = parentId ? categoryChildren(categoryPath(roots, parentId).at(-1) ?? {}) : roots
  const needle = name.trim().toLowerCase()
  return siblings.find((node) => staffStr(node, 'name', '').trim().toLowerCase() === needle)
}
