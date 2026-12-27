import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ActivitiesDashboardComponent } from './activities-dashboard.component';

describe('ActivitiesDashboardComponent', () => {
  const activity = {
    id: 5,
    title: 'Painting',
    description: 'Finger painting with the whole class',
    activity_date: '2026-12-28',
    category: 'art',
    images: [
      { id: 7, url: '/api/activity-images/7' },
      { id: 8, url: '/api/activity-images/8' },
    ],
    can_manage: false,
    created_at: '2026-12-01T08:00:00Z',
    updated_at: '2026-12-02T08:00:00Z',
  };
  let fixture: ComponentFixture<ActivitiesDashboardComponent>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ActivitiesDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(ActivitiesDashboardComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${environment.apiUrl}/activities`).flush([activity, { ...activity, id: 6, title: 'Singing', images: [] }]);
    fixture.detectChanges();
  });

  function openDetails(title: string): HTMLDialogElement {
    page.querySelector<HTMLButtonElement>(`[aria-label="Details of ${title}"]`)!.click();
    fixture.detectChanges();
    return page.querySelector('dialog')!;
  }

  it('opens the details of the chosen activity', () => {
    expect(page.querySelector('dialog')).toBeNull();
    const dialog = openDetails('Painting');
    expect(dialog.open).toBeTrue();
    expect(dialog.querySelector('h2')!.textContent).toBe('Painting');
    expect(dialog.textContent).toContain(activity.description);
  });

  it('switches between photos', () => {
    const dialog = openDetails('Painting');
    dialog.querySelector<HTMLButtonElement>('[aria-label="Show photo 2"]')!.click();
    fixture.detectChanges();
    expect(dialog.querySelector('a')!.href).toContain('/api/activity-images/8');
  });

  it('closes, and can then open an activity without photos', async () => {
    const dialog = openDetails('Painting');
    const closed = new Promise((resolve) => dialog.addEventListener('close', resolve));
    dialog.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click();
    await closed;
    fixture.detectChanges();
    expect(page.querySelector('dialog')).toBeNull();

    const next = openDetails('Singing');
    expect(next.querySelector('h2')!.textContent).toBe('Singing');
    expect(next.querySelector('img')).toBeNull();
  });

  function clickButton(dialog: HTMLElement, text: string) {
    Array.from(dialog.querySelectorAll('button')).find((b) => b.textContent!.includes(text))!.click();
  }

  it('downloads all photos using new links', () => {
    const saved: string[] = [];
    spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function (this: HTMLAnchorElement) {
      saved.push(this.download);
    });
    clickButton(openDetails('Painting'), 'Download all (2)');
    http.expectOne(`${environment.apiUrl}/activities/5`).flush({
      ...activity,
      images: activity.images.map((image) => ({ ...image, url: `${image.url}?new` })),
    });
    for (const id of [7, 8]) {
      http
        .expectOne(`${environment.apiUrl}/activity-images/${id}?new`)
        .flush(new Blob(['x'], { type: 'image/jpeg' }));
    }
    expect(saved).toEqual(['Painting 1.jpg', 'Painting 2.jpg']);
  });

  it('says so when a photo cannot be downloaded', () => {
    const dialog = openDetails('Painting');
    clickButton(dialog, 'Download photo');
    http.expectOne(`${environment.apiUrl}/activities/5`).flush('', { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]')!.textContent).toContain('Could not download');
  });
});
