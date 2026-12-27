import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Never send the token anywhere except our own API.
  if (!req.url.startsWith(`${environment.apiUrl}/`)) {
    return next(req);
  }

  const authService = inject(AuthService);
  const notifications = inject(NotificationService);
  const token = authService.getToken();

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only the current token can expire the session. This skips failed logins
      // (no token) and late responses from a session that has already ended.
      if (error.status === 401 && token && token === authService.getToken()) {
        authService.expireSession();
      } else if (error.status === 403) {
        notifications.error('You do not have permission to do that.');
      }
      return throwError(() => error);
    }),
  );
};
