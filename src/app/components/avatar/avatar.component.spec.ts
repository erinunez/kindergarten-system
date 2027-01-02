import { TestBed } from '@angular/core/testing';
import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  it('shows the first letter when the link no longer works, and a new link after that', () => {
    const fixture = TestBed.createComponent(AvatarComponent);
    const page: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('name', 'Siti');
    fixture.componentRef.setInput('photoUrl', 'data:image/png,expired');
    fixture.detectChanges();

    page.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(page.querySelector('img')).toBeNull();
    expect(page.textContent!.trim()).toBe('S');

    fixture.componentRef.setInput('photoUrl', 'data:image/png,new');
    fixture.detectChanges();
    expect(page.querySelector('img')!.getAttribute('src')).toBe('data:image/png,new');
  });
});
