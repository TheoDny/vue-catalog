/** Staff is desktop-first; the same sidebar stacks when the viewport is narrow. */
export function staffSidebarStacked(widthPx: number): boolean {
  return widthPx < 768
}
