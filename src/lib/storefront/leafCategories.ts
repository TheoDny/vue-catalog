import { staffList, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Level-3 leaves only — products cannot belong to parents. */
export function leafCategories(nodes: StaffRow[]): StaffRow[] {
  const leaves: StaffRow[] = []
  function walk(node: StaffRow, depth: number): void {
    const children = staffList(node, 'children')
    const level = Number(node.level ?? depth)
    if (!children.length && level >= 3) {
      leaves.push(node)
      return
    }
    if (!children.length && level === 0 && depth >= 3) {
      leaves.push(node)
      return
    }
    for (const child of children) walk(child, depth + 1)
    if (!children.length && depth === 3) leaves.push(node)
  }
  for (const node of nodes) walk(node, 1)
  return leaves
}
