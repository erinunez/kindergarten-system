import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { AvatarComponent } from './components/avatar/avatar.component';
import { AuthService } from './services/auth.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgTemplateOutlet, AvatarComponent],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  title = 'kindergarten-app';
  menuOpen = false;

  constructor(
    public authService: AuthService,
    public notifications: NotificationService
  ) {}

  ngOnInit() {
    this.authService.refreshPhoto();
  }

  logout() {
    this.closeMenu();
    this.authService.logout();
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }
}
