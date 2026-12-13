export function stockMessage(stockQuantity: number | undefined): string | null {
  if (stockQuantity === 0) return 'Out of stock'
  if (stockQuantity !== undefined && stockQuantity >= 1 && stockQuantity <= 5) {
    return `Only ${stockQuantity} left`
  }
  return null
}

export function isBuyable(stockQuantity: number | undefined): boolean {
  return stockQuantity !== 0
}
