import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'staff' | 'parent';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Check for stored user on init
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(email: string, password: string): Observable<boolean> {
    // Mock authentication - in production, this would call an API
    return new Observable(observer => {
      setTimeout(() => {
        // Mock users for demonstration
        const mockUsers: User[] = [
          { id: '1', email: 'admin@nursery.com', name: 'Admin User', role: 'admin' },
          { id: '2', email: 'staff@nursery.com', name: 'Staff Member', role: 'staff' },
          { id: '3', email: 'parent@example.com', name: 'Parent User', role: 'parent' }
        ];

        const user = mockUsers.find(u => u.email === email);
        if (user && password === 'password') {
          this.currentUserSubject.next(user);
          localStorage.setItem('currentUser', JSON.stringify(user));
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 500);
    });
  }

  register(email: string, password: string, name: string, role: 'parent' = 'parent'): Observable<boolean> {
    // Mock registration
    return new Observable(observer => {
      setTimeout(() => {
        const newUser: User = {
          id: Date.now().toString(),
          email,
          name,
          role
        };
        this.currentUserSubject.next(newUser);
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        observer.next(true);
        observer.complete();
      }, 500);
    });
  }

  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  hasRole(role: 'admin' | 'staff' | 'parent'): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === role || user?.role === 'admin';
  }
}
