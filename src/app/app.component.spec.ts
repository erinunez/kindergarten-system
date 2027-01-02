import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { UserRole } from './models/user';

describe('AppComponent', () => {
  function render(role?: UserRole): HTMLElement {
    sessionStorage.clear();
    if (role) {
      sessionStorage.setItem(
        'session',
        JSON.stringify({ token: 't', user: { id: 1, name: 'Aina', role } }),
      );
    }
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const links = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('nav a')).map((a) => a.textContent?.trim()).filter(Boolean);

  afterEach(() => sessionStorage.clear());

  it('shows only public links to guests', () => {
    expect(links(render())).toEqual(['Home', 'Contacts', 'Login']);
  });

  for (const role of ['admin', 'teacher', 'parent'] as const) {
    it(`lets a ${role} open the change password and my photo pages`, () => {
      const page = render(role);
      expect(page.querySelector('nav a[href="/password"]')).not.toBeNull();
      expect(page.querySelector('nav a[href="/photo"]')).not.toBeNull();
    });
  }

  it('shows Students but not Users to teachers', () => {
    const shown = links(render('teacher'));
    expect(shown).toContain('Students');
    expect(shown).not.toContain('Users');
  });

  it('shows Activities but not admin or teacher links to parents', () => {
    const shown = links(render('parent'));
    expect(shown).toContain('Activities');
    expect(shown).not.toContain('Activity Logs');
    expect(shown).toContain('Attendance');
    expect(shown).not.toContain('Students');
    expect(shown).not.toContain('Users');
  });

  it('shows every link and the user name to admins', () => {
    const el = render('admin');
    expect(links(el)).toContain('Students');
    expect(links(el)).toContain('Users');
    expect(links(el)).toContain('Activity Logs');
    expect(el.textContent).toContain('Welcome, Aina');
  });
});
