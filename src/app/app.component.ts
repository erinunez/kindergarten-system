import { Component, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'kindergarten-app';
  staffMenuOpen = false;

  constructor(public authService: AuthService) {}

  logout() {
    this.authService.logout();
  }

  toggleStaffMenu() {
    this.staffMenuOpen = !this.staffMenuOpen;
  }

  closeStaffMenu() {
    this.staffMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.staff-menu-container')) {
      this.staffMenuOpen = false;
    }
  }
}
