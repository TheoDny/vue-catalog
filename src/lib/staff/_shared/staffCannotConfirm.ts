export function canConfirmPreorder(isStaff: boolean, lineCount: number): boolean {
  return !isStaff && lineCount > 0
}
