import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { UsersComponent } from './users.component';

describe('UsersComponent', () => {
  const api = environment.apiUrl;
  const teacher = { id: 2, name: 'Aina', email: 'aina@example.com', role: 'teacher', children: [], created_at: '2026-12-01T08:00:00Z' };
  let fixture: ComponentFixture<UsersComponent>;
  let component: UsersComponent;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(UsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${api}/user`).flush([teacher]);
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
  });

  const passwordInput = () => {
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('#user-password');
  };

  it('sends the password the admin typed for a new user', () => {
    component.openCreate();
    expect(passwordInput()).not.toBeNull();
    const user = { name: 'New', email: 'new@example.com', role: 'teacher' as const, password: 'long-enough' };
    component.form.setValue(user);
    component.save();
    const request = http.expectOne({ method: 'POST', url: `${api}/user` });
    expect(request.request.body).toEqual(user);
    request.flush({ id: 3 });
    http.expectOne(`${api}/user`).flush([]);
  });

  it('sends the photo chosen in the form, and not again for the next user', () => {
    component.openCreate();
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('#user-photo') as HTMLInputElement;
    const files = new DataTransfer();
    files.items.add(new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    input.files = files.files;
    input.dispatchEvent(new Event('change'));
    component.form.setValue({ name: 'New', email: 'new@example.com', role: 'teacher', password: 'long-enough' });
    component.save();
    const request = http.expectOne({ method: 'POST', url: `${api}/user` });
    expect(((request.request.body as FormData).get('photo') as File).name).toBe('a.jpg');
    request.flush({ id: 3 });
    http.expectOne(`${api}/user`).flush([teacher]);

    component.openEdit(component.users[0]);
    component.save();
    http.expectOne({ method: 'PUT', url: `${api}/users/2` }).flush({ message: 'ok', data: teacher });
    http.expectOne(`${api}/user`).flush([]);
  });

  it('does not save a new user with a short password', () => {
    component.openCreate();
    component.form.setValue({ name: 'New', email: 'new@example.com', role: 'teacher', password: 'short' });
    component.save();
    expect(component.form.controls.password.hasError('minlength')).toBeTrue();
  });

  it('does not ask for or send a password when editing', () => {
    component.openEdit(component.users[0]);
    expect(passwordInput()).toBeNull();
    component.save();
    const request = http.expectOne({ method: 'PUT', url: `${api}/users/2` });
    expect(request.request.body).toEqual({ name: 'Aina', email: 'aina@example.com', role: 'teacher' });
    request.flush({ message: 'ok', data: teacher });
    http.expectOne(`${api}/user`).flush([]);
  });
});
