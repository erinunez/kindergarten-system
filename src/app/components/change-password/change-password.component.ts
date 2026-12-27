import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { matchesPassword } from '../../utils/matches-password';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder).nonNullable;
  private authService = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  saving = false;
  error = '';

  form = this.fb.group({
    current_password: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
    password_confirmation: ['', [Validators.required, matchesPassword]],
  });

  recheckConfirmation() {
    this.form.controls.password_confirmation.updateValueAndValidity();
  }

  save() {
    this.error = '';
    // The API compares both passwords, so its message about the new one may
    // have been solved by changing the current one.
    this.form.controls.password.updateValueAndValidity();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.authService.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success('Password changed. Your other devices have been logged out.');
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.saving = false;
        if (!applyFieldErrors(this.form, err)) {
          this.error = getErrorMessage(err, 'Could not change the password. Please try again.');
        }
      },
    });
  }
}
