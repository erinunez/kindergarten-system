import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { authGuard, guestGuard, roleGuard } from '../guards/auth.guard';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Component({ template: '' })
class PageComponent {}

describe('Authentication', () => {
  const base = environment.apiUrl;
  let auth: AuthService;
  let http: HttpTestingController;
  let client: HttpClient;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([
          { path: '', component: PageComponent },
          { path: 'auth', component: PageComponent, canActivate: [guestGuard] },
          { path: 'students', component: PageComponent, canActivate: [authGuard, roleGuard('teacher')] },
          { path: 'users', component: PageComponent, canActivate: [authGuard, roleGuard('admin')] },
        ]),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
    sessionStorage.clear();
  });

  function login(role = 'teacher', token = 'token-1') {
    auth.login({ email: 'a@example.com', password: 'x' }).subscribe();
    http.expectOne(`${base}/login`).flush({ message: 'ok', user: { id: 1, name: 'A', role }, token });
  }

  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  it('stores the session and sends the token to the API only', () => {
    login();
    expect(sessionStorage.getItem('session')).toContain('token-1');

    client.get(`${base}/students`).subscribe();
    client.get('https://example.com/data').subscribe();
    const api = http.expectOne(`${base}/students`).request;
    const other = http.expectOne('https://example.com/data').request;
    expect(api.headers.get('Authorization')).toBe('Bearer token-1');
    expect(other.headers.has('Authorization')).toBeFalse();
  });

  it('leaves a failed login to the form', () => {
    const navigate = spyOn(router, 'navigate');
    let status = 0;
    auth.login({ email: 'a@example.com', password: 'bad' }).subscribe({ error: (e) => (status = e.status) });
    http.expectOne(`${base}/login`).flush({ message: 'Invalid email or password' }, unauthorized);
    expect(status).toBe(401);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('revokes the token on the server and clears it locally on logout', () => {
    login();
    auth.logout();
    const request = http.expectOne(`${base}/logout`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-1');
    expect(auth.isAuthenticated()).toBeFalse();
    expect(sessionStorage.getItem('session')).toBeNull();
    request.flush({ message: 'Unauthenticated.' }, unauthorized);
    expect(TestBed.inject(NotificationService).current()).toBeNull();
  });

  it('ends the session when the API rejects the token', () => {
    login();
    const navigate = spyOn(router, 'navigate');
    client.get(`${base}/students`).subscribe({ error: () => {} });
    http.expectOne(`${base}/students`).flush({}, unauthorized);
    expect(auth.isAuthenticated()).toBeFalse();
    expect(navigate).toHaveBeenCalledOnceWith(['/auth'], jasmine.anything());
  });

  it('ignores a late 401 from an earlier session', () => {
    login('teacher', 'old');
    client.get(`${base}/students`).subscribe({ error: () => {} });
    const late = http.expectOne(`${base}/students`);
    login('teacher', 'new');
    late.flush({}, unauthorized);
    expect(auth.getToken()).toBe('new');
  });

  it('keeps the session on 403', () => {
    login();
    client.get(`${base}/user`).subscribe({ error: () => {} });
    http.expectOne(`${base}/user`).flush({}, { status: 403, statusText: 'Forbidden' });
    expect(auth.isAuthenticated()).toBeTrue();
    expect(TestBed.inject(NotificationService).current()?.type).toBe('error');
  });

  it('sends guests to login and remembers the page', async () => {
    await router.navigateByUrl('/students');
    expect(router.url).toBe('/auth?returnUrl=%2Fstudents');
  });

  it('enforces roles on routes', async () => {
    login('parent');
    await router.navigateByUrl('/students');
    expect(router.url).toBe('/');

    login('teacher');
    await router.navigateByUrl('/students');
    expect(router.url).toBe('/students');
    await router.navigateByUrl('/users');
    expect(router.url).toBe('/');

    login('admin');
    await router.navigateByUrl('/users');
    expect(router.url).toBe('/users');
    await router.navigateByUrl('/auth');
    expect(router.url).toBe('/');
  });
});
