import { createRouter, createWebHistory } from 'vue-router'
import { staffGuard } from '@/router/guards'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/storefront/HomeView.vue'),
    },
    {
      path: '/checkout',
      name: 'checkout-preview',
      component: () => import('@/views/checkout/CheckoutPreviewView.vue'),
    },
    {
      path: '/checkout/confirm',
      redirect: '/checkout',
    },
    {
      path: '/preorders/:token',
      name: 'pending-preorder',
      component: () => import('@/views/checkout/PendingPreorderView.vue'),
    },
    {
      path: '/orders/:token',
      name: 'order-access',
      component: () => import('@/views/checkout/OrderAccessView.vue'),
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/storefront/CartView.vue'),
    },
    {
      path: '/products/:productId',
      name: 'product',
      component: () => import('@/views/storefront/ProductView.vue'),
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('@/views/storefront/CatalogView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterView.vue'),
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPasswordView.vue'),
    },
    {
      path: '/reset-password/:token',
      name: 'reset-password',
      component: () => import('@/views/auth/ResetPasswordView.vue'),
    },
    {
      path: '/invitations/:token',
      name: 'invitation',
      component: () => import('@/views/auth/InvitationView.vue'),
    },
    {
      path: '/staff/suppliers',
      name: 'staff-suppliers',
      component: () => import('@/views/staff/supplier/StaffSuppliersView.vue'),
    },
    {
      path: '/staff/suppliers/:supplierId',
      name: 'staff-supplier-detail',
      component: () => import('@/views/staff/supplier/StaffSupplierDetailView.vue'),
    },
    {
      path: '/staff/vat',
      name: 'staff-vat',
      component: () => import('@/views/staff/vat/StaffVatView.vue'),
    },
    {
      path: '/staff/roles',
      name: 'staff-roles',
      component: () => import('@/views/staff/role/StaffRolesView.vue'),
    },
    {
      path: '/staff/logs',
      name: 'staff-logs',
      component: () => import('@/views/staff/log/StaffLogsView.vue'),
    },
    {
      path: '/staff/invitations',
      name: 'staff-invitations',
      component: () => import('@/views/staff/invitation/StaffInvitationsView.vue'),
    },
    {
      path: '/staff/homepage',
      name: 'staff-homepage',
      component: () => import('@/views/staff/homepage/StaffHomepageView.vue'),
    },
    {
      path: '/staff/categories',
      name: 'staff-categories',
      component: () => import('@/views/staff/category/StaffCategoriesView.vue'),
    },
    {
      path: '/staff/orders',
      name: 'staff-orders',
      component: () => import('@/views/staff/order/StaffOrdersView.vue'),
    },
    {
      path: '/staff/orders/:orderId',
      name: 'staff-order-detail',
      component: () => import('@/views/staff/order/StaffOrderDetailView.vue'),
    },
    {
      path: '/staff/restocks',
      name: 'staff-restocks',
      component: () => import('@/views/staff/restock/StaffRestocksView.vue'),
    },
    {
      path: '/staff/restocks/new',
      name: 'staff-restock-draft',
      component: () => import('@/views/staff/restock/StaffRestockDraftView.vue'),
    },
    {
      path: '/staff/restocks/:restockId/decision',
      name: 'staff-restock-decision',
      component: () => import('@/views/staff/restock/StaffRestockDecisionView.vue'),
    },
    {
      path: '/staff/restocks/:restockId',
      name: 'staff-restock-detail',
      component: () => import('@/views/staff/restock/StaffRestockDetailView.vue'),
    },
    {
      path: '/staff/movements',
      name: 'staff-movements',
      component: () => import('@/views/staff/movement/StaffMovementsView.vue'),
    },
    {
      path: '/staff/products',
      name: 'staff-products',
      redirect: '/staff/stock',
    },
    {
      path: '/staff/products/new',
      name: 'staff-product-new',
      component: () => import('@/views/staff/product/StaffProductFormView.vue'),
    },
    {
      path: '/staff/products/:productId',
      name: 'staff-product-edit',
      component: () => import('@/views/staff/product/StaffProductFormView.vue'),
    },
    {
      path: '/staff/profile',
      name: 'staff-profile',
      component: () => import('@/views/staff/profile/StaffProfileView.vue'),
    },
    {
      path: '/staff/stock',
      name: 'staff-stock',
      component: () => import('@/views/staff/stock/StaffStockView.vue'),
    },
    {
      path: '/account',
      name: 'account',
      component: () => import('@/views/account/dashboard/DashboardView.vue'),
    },
    {
      path: '/account/information',
      name: 'account-information',
      component: () => import('@/views/account/profile/InformationView.vue'),
    },
    {
      path: '/account/sessions',
      name: 'account-sessions',
      component: () => import('@/views/account/session/SessionsView.vue'),
    },
    {
      path: '/account/addresses',
      name: 'account-addresses',
      component: () => import('@/views/account/address/AddressesView.vue'),
    },
    {
      path: '/account/orders',
      name: 'account-orders',
      component: () => import('@/views/account/order/OrdersView.vue'),
    },
    {
      path: '/account/orders/:orderId',
      name: 'account-order-detail',
      component: () => import('@/views/account/order/OrderDetailView.vue'),
    },
    {
      path: '/access-denied',
      name: 'access-denied',
      component: () => import('@/views/AccessDeniedView.vue'),
    },
  ],
})

router.beforeEach((to, from) => staffGuard(to, from))

export default router
