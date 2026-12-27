import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { ChangePasswordComponent } from './change-password.component';

describe('ChangePasswordComponent', () => {
  const url = `${environment.apiUrl}/user/password`;
  const passwords = {
    current_password: 'old-password',
    password: 'brand-new-one',
    password_confirmation: 'brand-new-one',
  };
  let fixture: ComponentFixture<ChangePasswordComponent>;
  let component: ChangePasswordComponent;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChangePasswordComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
  });

  const alertText = () => {
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('[role="alert"]')?.textContent ?? '';
  };

  it('sends the passwords and confirms the change', () => {
    component.form.setValue(passwords);
    component.save();
    const request = http.expectOne({ method: 'PUT', url });
    expect(request.request.body).toEqual(passwords);
    request.flush({ message: 'ok' });
    expect(TestBed.inject(NotificationService).current()?.type).toBe('success');
    expect(navigate).toHaveBeenCalledOnceWith(['/']);
  });

  it('does not send a new password that is short or not repeated correctly', () => {
    component.form.setValue({ ...passwords, password: 'short', password_confirmation: 'short' });
    component.save();
    expect(alertText()).toContain('at least 8 characters');

    component.form.setValue({ ...passwords, password_confirmation: 'something-else' });
    component.save();
    expect(alertText()).toContain('Passwords do not match.');
  });

  it('notices when the new password is changed after it was confirmed', () => {
    component.form.setValue(passwords);
    const input = fixture.nativeElement.querySelector('#new-password') as HTMLInputElement;
    input.value = 'another-new-one';
    input.dispatchEvent(new Event('input'));
    expect(component.form.controls.password_confirmation.hasError('mismatch')).toBeTrue();
  });

  it('shows a wrong current password on its field and stays on the page', () => {
    component.form.setValue(passwords);
    component.save();
    http.expectOne(url).flush(
      { message: 'x', errors: { current_password: ['The current password is incorrect.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    expect(alertText()).toContain('The current password is incorrect.');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('asks to wait after too many attempts', () => {
    component.form.setValue(passwords);
    component.save();
    http.expectOne(url).flush({}, { status: 429, statusText: 'Too Many Requests' });
    expect(alertText()).toContain('Too many attempts');
    expect(component.saving).toBeFalse();
  });
});
