import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/user';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return (
    authService.isAuthenticated() ||
    router.createUrlTree(['/auth'], { queryParams: { returnUrl: state.url } })
  );
};

/** Use after authGuard. Admins are always allowed. */
export const roleGuard = (role: UserRole): CanActivateFn => () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.hasRole(role)) {
    return true;
  }

  inject(NotificationService).error('You do not have access to that page.');
  return router.createUrlTree(['/']);
};

/** Keeps logged-in users off the login page. */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return !authService.isAuthenticated() || router.createUrlTree(['/']);
};
