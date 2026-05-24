import { defineNuxtRouteMiddleware, useCookie, navigateTo } from '#app';

export default defineNuxtRouteMiddleware((to) => {
  const session = useCookie('pharmahub_session');
  const role = useCookie('pharmahub_role');

  // Allowed public routes
  const publicRoutes = ['/login', '/'];

  if (!session.value) {
    // If not logged in and trying to access a private route, redirect to login
    if (!publicRoutes.includes(to.path)) {
      return navigateTo('/login');
    }
  } else {
    // If logged in and trying to access login or landing page, redirect based on role
    if (to.path === '/login' || to.path === '/') {
      return role.value === 'admin' 
        ? navigateTo('/admin-dashboard') 
        : navigateTo('/customer-home');
    }

    // Role-based route guard
    const adminRoutes = [
      '/admin-dashboard',
      '/admin-orders',
      '/admin-inventory',
      '/admin-crm',
      '/admin-order-detail'
    ];
    const customerOnlyRoutes = [
      '/customer-home',
      '/symptom-checker',
      '/order-history',
      '/order-confirmation'
    ];

    if (adminRoutes.includes(to.path) && role.value !== 'admin') {
      // Customer trying to access admin pages -> redirect to customer home
      return navigateTo('/customer-home');
    }

    if (customerOnlyRoutes.includes(to.path) && role.value === 'admin') {
      // Admin trying to access customer-only pages -> redirect to admin dashboard
      return navigateTo('/admin-dashboard');
    }
  }
});
