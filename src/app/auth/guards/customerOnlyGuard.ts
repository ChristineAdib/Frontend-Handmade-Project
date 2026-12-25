import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../Services/auth';

export const customerOnlyGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (!authService.isLoggedIn()) {
    return true;
  }

  const roles = authService.getUser()?.roles || [];
  if (roles.includes('Seller')) {
    router.navigate(['/seller/overview']);
    return false;
  }

  return true;
};
