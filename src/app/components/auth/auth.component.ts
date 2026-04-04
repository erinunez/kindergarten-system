import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  isLogin = true;
  email = '';
  password = '';
  name = '';
  error = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.email = '';
    this.password = '';
    this.name = '';
  }

  async onSubmit() {
    this.error = '';
    this.loading = true;

    try {
      if (this.isLogin) {
        this.authService.login(this.email, this.password).subscribe(success => {
          this.loading = false;
          if (success) {
            this.router.navigate(['/']);
          } else {
            this.error = 'Invalid email or password';
          }
        });
      } else {
        this.authService.register(this.email, this.password, this.name).subscribe(success => {
          this.loading = false;
          if (success) {
            this.router.navigate(['/']);
          } else {
            this.error = 'Registration failed. Please try again.';
          }
        });
      }
    } catch (err) {
      this.loading = false;
      this.error = 'An error occurred. Please try again.';
    }
  }
}
