export function canShowCheckoutCta(lineCount: number, isStaff: boolean): boolean {
  return lineCount > 0 && !isStaff
}
