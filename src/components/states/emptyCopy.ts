/** Dedicated empty-state copy from spec §21 / loading-empty mockup. */
export const emptyCopy = {
  cart: {
    title: 'Your cart is empty',
    description: 'Browse the catalog to find products.',
  },
  catalog: {
    title: 'No products match',
    description: 'Search remains visible and applied filters can be removed.',
  },
  currentOrders: {
    title: 'No active order yet',
    description: 'Completed orders will remain available in Past orders.',
  },
  pastOrders: {
    title: 'No past orders',
    description: 'Delivered and cancelled orders will appear here.',
  },
  addresses: {
    title: 'No delivery addresses',
    description: 'Add an address before payment.',
  },
  stockMovements: {
    title: 'No stock movements',
    description: 'The immutable registry is empty for this filter.',
  },
  restocks: {
    title: 'No restocks',
    description: 'Create a draft from a linked supplier.',
  },
  linkedSupplier: {
    title: 'No linked supplier',
    description: 'This product cannot be added to a restock.',
  },
  selections: {
    title: 'Our selections',
    description: 'Heading stays. Offer a route to the complete catalog.',
  },
} as const
