import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { matchesPassword } from '../../utils/matches-password';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, FieldErrorComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  private fb = inject(FormBuilder).nonNullable;
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isLogin = true;
  error = '';
  success = '';
  loading = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  // Sign-up is for parents. An admin adds the other accounts on the Users page.
  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    password_confirmation: ['', [Validators.required, matchesPassword]],
  });

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.success = '';
    this.loginForm.reset();
    this.registerForm.reset();
  }

  recheckConfirmation() {
    this.registerForm.controls.password_confirmation.updateValueAndValidity();
  }

  login() {
    this.error = '';
    this.success = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/');
      },
      error: (err) => {
        this.loading = false;
        this.error = getErrorMessage(err, 'Login failed. Please try again.');
      },
    });
  }

  register() {
    this.error = '';
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.authService.register(this.registerForm.getRawValue()).subscribe({
      next: (user) => {
        this.loading = false;
        this.toggleMode();
        this.loginForm.patchValue({ email: user.email });
        this.success = 'Your account has been created. Please log in.';
      },
      error: (err) => {
        this.loading = false;
        if (!applyFieldErrors(this.registerForm, err)) {
          this.error = getErrorMessage(err, 'Registration failed. Please try again.');
        }
      },
    });
  }
}
