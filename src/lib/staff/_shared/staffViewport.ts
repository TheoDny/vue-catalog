/** Below md (768px) the staff nav is a left Sheet; from 768px the sidebar sits beside content. */
export function staffSidebarStacked(widthPx: number): boolean {
  return widthPx < 768
}
