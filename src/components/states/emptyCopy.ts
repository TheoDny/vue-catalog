/** Dedicated empty-state copy from spec §21 / loading-empty mockup. */
export const emptyCopy = {
  cart: {
    title: 'Your cart is empty',
    description: 'Browse the catalog to find products.',
  },
  checkoutSelection: {
    title: 'Nothing selected',
    description: 'Return to the cart and choose at least one available line.',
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
  saleOrders: {
    title: 'No sale orders',
    description: 'Nothing matches this search, status, delivery, or date range.',
  },
  restocksAttention: {
    title: 'Nothing needs attention',
    description: 'Drafts and sent restocks appear here. Clear filters if you narrowed the list.',
  },
  applicationLogs: {
    title: 'No application logs',
    description: 'Nothing matches this kind, action, resource, actor, or date range.',
  },
  invitations: {
    title: 'No invitations yet',
    description: 'Send an Employee invitation. The invitee sets password, names, and optional photo.',
  },
  invitationsFilter: {
    title: 'No invitations match',
    description: 'Try another tab or clear the email search.',
  },
  vatRates: {
    title: 'No VAT rates yet',
    description: 'Create a rate so product forms can assign tax.',
  },
  vatRatesFilter: {
    title: 'No VAT rates match',
    description: 'Clear search, status, or usage filters to see the full directory.',
  },
  staffRoles: {
    title: 'No staff accounts',
    description: 'Staff invited from Invitations appear here once they accept.',
  },
  staffRolesFilter: {
    title: 'No staff match',
    description: 'Clear the name or email search to see the full directory.',
  },

  linkedSupplier: {
    title: 'No linked supplier',
    description: 'This product cannot be added to a restock.',
  },
  suppliers: {
    title: 'No suppliers yet',
    description: 'Create a supplier so products can be linked and restocked.',
  },
  suppliersFilter: {
    title: 'No suppliers match',
    description: 'Clear the search to see the full network.',
  },
  supplierProducts: {
    title: 'No products linked',
    description: 'Link catalog products so this supplier can restock them.',
  },
  selections: {
    title: 'Our selections',
    description: 'Heading stays. Offer a route to the complete catalog.',
  },
} as const
