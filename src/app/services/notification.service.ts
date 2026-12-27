import { Injectable, signal } from '@angular/core';

export interface Notification {
  type: 'success' | 'error';
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  readonly current = signal<Notification | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  success(message: string): void {
    this.show({ type: 'success', message });
  }

  error(message: string): void {
    this.show({ type: 'error', message });
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }

  private show(notification: Notification): void {
    clearTimeout(this.timer);
    this.current.set(notification);
    this.timer = setTimeout(() => this.current.set(null), 5000);
  }
}
