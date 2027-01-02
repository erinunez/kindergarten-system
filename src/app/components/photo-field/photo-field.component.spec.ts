import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhotoChange } from '../../utils/photo';
import { PhotoFieldComponent } from './photo-field.component';

describe('PhotoFieldComponent', () => {
  let fixture: ComponentFixture<PhotoFieldComponent>;
  let page: HTMLElement;
  let changes: PhotoChange[];

  function open(currentUrl: string | null) {
    fixture = TestBed.createComponent(PhotoFieldComponent);
    fixture.componentRef.setInput('inputId', 'photo');
    fixture.componentRef.setInput('name', 'Aina');
    fixture.componentRef.setInput('currentUrl', currentUrl);
    changes = [];
    fixture.componentInstance.changed.subscribe((change) => changes.push(change));
    page = fixture.nativeElement;
    fixture.detectChanges();
  }

  function choose(file: File) {
    const input = page.querySelector<HTMLInputElement>('#photo')!;
    const files = new DataTransfer();
    files.items.add(file);
    input.files = files.files;
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function click(text: string) {
    Array.from(page.querySelectorAll('button')).find((b) => b.textContent!.trim() === text)!.click();
    fixture.detectChanges();
  }

  const shown = () => page.querySelector('app-avatar img')?.getAttribute('src') ?? null;
  const image = () => new File(['x'], 'aina.jpg', { type: 'image/jpeg' });

  it('shows the first letter of the name without a photo', () => {
    open(null);
    expect(shown()).toBeNull();
    expect(page.querySelector('app-avatar')!.textContent).toContain('A');
    expect(page.textContent).not.toContain('Remove photo');
  });

  it('previews a chosen photo and goes back to the saved one on undo', () => {
    open('data:,saved');
    const file = image();
    choose(file);
    expect(shown()).toMatch(/^blob:/);
    click('Undo');
    expect(shown()).toBe('data:,saved');
    expect(changes).toEqual([
      { file, removed: false },
      { file: null, removed: false },
    ]);
  });

  it('marks the saved photo for removal', () => {
    open('data:,saved');
    click('Remove photo');
    expect(shown()).toBeNull();
    expect(changes).toEqual([{ file: null, removed: true }]);
  });

  it('refuses a file that is not an image and keeps the saved photo', () => {
    open('data:,saved');
    choose(new File(['x'], 'notes.pdf', { type: 'application/pdf' }));
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('not a JPG, PNG or WebP');
    expect(shown()).toBe('data:,saved');
    expect(changes).toEqual([]);
  });
});
