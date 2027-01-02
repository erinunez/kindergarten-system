import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../models/auth';
import { MessageResponse, UpdateResponse } from '../models/api';
import { User, UserRole } from '../models/user';
import { withPhotoUrl } from '../utils/photo';
import { NotificationService } from './notification.service';

interface Session {
  token: string;
  user: User;
}

const SESSION_KEY = 'session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private notifications = inject(NotificationService);
  private photoUrl = `${environment.apiUrl}/user/photo`;

  // Kept in sessionStorage, not localStorage: the API's tokens never expire,
  // so the login should not outlive the browser tab.
  private session = new BehaviorSubject<Session | null>(this.readSession());
  public currentUser$ = this.session.pipe(map((session) => session?.user ?? null));

  constructor() {
    // Left behind by the earlier mock login.
    localStorage.removeItem('currentUser');
  }

  login(credentials: LoginRequest): Observable<User> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/login`, credentials)
      .pipe(
        map(({ token, user }) => ({ token, user: withPhotoUrl(user) })),
        tap((session) => this.setSession(session)),
        map(({ user }) => user),
      );
  }

  register(request: RegisterRequest): Observable<User> {
    return this.http
      .post<RegisterResponse>(`${environment.apiUrl}/register`, request)
      .pipe(map(({ user }) => user));
  }

  /** This session stays valid; the user's other sessions are ended by the API. */
  changePassword(request: ChangePasswordRequest): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${environment.apiUrl}/user/password`, request);
  }

  /** Saves the logged-in user's own photo, or removes it when there is no file. */
  changePhoto(file: File | null): Observable<unknown> {
    if (!file) {
      return this.http
        .delete<MessageResponse>(this.photoUrl)
        .pipe(tap(() => this.setPhotoUrl(null)));
    }
    const body = new FormData();
    body.append('photo', file);
    return this.http
      .post<UpdateResponse<User>>(this.photoUrl, body)
      .pipe(tap(({ data }) => this.setPhotoUrl(withPhotoUrl(data).photo_url)));
  }

  /** The session can outlive the link to the photo, so this gets a new one. */
  refreshPhoto(): void {
    const token = this.getToken();
    if (!token) return;
    this.http.get<Pick<User, 'photo_url'>>(this.photoUrl).subscribe({
      next: (photo) => {
        // Someone else may have logged in while this was loading.
        if (token === this.getToken()) this.setPhotoUrl(withPhotoUrl(photo).photo_url);
      },
      // The first letter of the name is shown instead.
      error: () => {},
    });
  }

  logout(): void {
    if (this.isAuthenticated()) {
      // The local session ends even if the server cannot be reached.
      this.http
        .post<MessageResponse>(`${environment.apiUrl}/logout`, null)
        .subscribe({ error: () => {} });
    }
    this.setSession(null);
    this.router.navigate(['/auth']);
  }

  /** Called when the API no longer accepts the token. */
  expireSession(): void {
    this.setSession(null);
    this.notifications.error('Your session has expired. Please log in again.');
    this.router.navigate(['/auth'], {
      queryParams: { returnUrl: this.router.url },
    });
  }

  getToken(): string | null {
    return this.session.value?.token ?? null;
  }

  getCurrentUser(): User | null {
    return this.session.value?.user ?? null;
  }

  updateCurrentUser(user: User): void {
    if (this.session.value) {
      this.setSession({ ...this.session.value, user });
    }
  }

  isAuthenticated(): boolean {
    return this.session.value !== null;
  }

  /** Admins pass every role check. */
  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user?.role === role || user?.role === 'admin';
  }

  private setPhotoUrl(photo_url: string | null | undefined): void {
    const user = this.getCurrentUser();
    if (user) this.updateCurrentUser({ ...user, photo_url });
  }

  private setSession(session: Session | null): void {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
    this.session.next(session);
  }

  private readSession(): Session | null {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
      return session?.token && session?.user ? session : null;
    } catch {
      return null;
    }
  }
}
