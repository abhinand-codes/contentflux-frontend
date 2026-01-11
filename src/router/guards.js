import { useAuthStore } from '../stores/auth';

export function requiresAuth(to, from, next) {
  const authStore = useAuthStore();
  
  if (!authStore.token || !authStore.user) {
    next({ path: '/' });
  } else {
    next();
  }
}

export function requiresRole(allowedRoles) {
  return (to, from, next) => {
    const authStore = useAuthStore();
    
    if (!authStore.token || !authStore.user) {
      next({ path: '/' });
      return;
    }
    
    const userRole = authStore.user.role?.name;
    
    if (!allowedRoles.includes(userRole)) {
      // Redirect admin to admin dashboard, user to feed
      if (userRole === 'admin') {
        next({ path: '/admin/dashboard' });
      } else {
        next({ path: '/feed' });
      }
      return;
    }
    
    next();
  };
}
