/** Address JSON uses `default`; older UI used `isDefault`. */
export function isDefaultAddress(item: { default?: boolean; isDefault?: boolean }): boolean {
  return item.default === true || item.isDefault === true
}
