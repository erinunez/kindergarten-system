import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { CreateActivityComponent } from './create-activity.component';

describe('CreateActivityComponent', () => {
  const url = `${environment.apiUrl}/activities`;
  const activity = {
    id: 5,
    title: 'Painting',
    description: 'Fun',
    activity_date: '2026-12-28',
    category: 'music',
    images: [{ id: 7, url: '/api/activity-images/7' }],
    can_manage: true,
  };
  let http: HttpTestingController;
  let navigate: jasmine.Spy;
  let fixture: ComponentFixture<CreateActivityComponent>;

  function open(id?: string): CreateActivityComponent {
    TestBed.configureTestingModule({
      imports: [CreateActivityComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(CreateActivityComponent);
    fixture.componentInstance.ngOnInit();
    return fixture.componentInstance;
  }

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
  });

  function choose(component: CreateActivityComponent, ...files: File[]) {
    component.addImages({ target: { files, value: '' } } as unknown as Event);
  }

  const image = (name: string, type = 'image/jpeg', size = 1) =>
    new File([new Uint8Array(size)], name, { type });

  it('does not send text that is only spaces', () => {
    const component = open();
    component.form.patchValue({ title: '   ', description: 'Fun' });
    component.save();
    expect(component.form.controls.title.hasError('required')).toBeTrue();
  });

  it('rejects files the API would not accept', () => {
    const component = open();
    choose(component, image('notes.pdf', 'application/pdf'));
    expect(component.imageError).toContain('notes.pdf is not');
    choose(component, image('big.jpg', 'image/jpeg', 5 * 1024 * 1024 + 1));
    expect(component.imageError).toContain('larger than 5 MB');
    expect(component.newImages).toEqual([]);
  });

  it('stops at ten images', () => {
    const component = open();
    choose(component, ...Array.from({ length: 11 }, (_, i) => image(`${i}.jpg`)));
    expect(component.newImages.length).toBe(10);
    expect(component.imageError).toContain('at most 10');
  });

  it('loads an activity and sends the images that were removed', () => {
    const component = open('5');
    http.expectOne(`${url}/5`).flush(activity);
    expect(component.form.getRawValue().category).toBe('music');
    component.removeSavedImage(component.savedImages[0]);
    component.save();
    const sent = http.expectOne({ method: 'POST', url: `${url}/5` });
    expect(sent.request.body.getAll('removed_image_ids[]')).toEqual(['7']);
    sent.flush({ message: 'ok', data: activity });
    expect(navigate).toHaveBeenCalledWith(['/activities']);
  });

  it("does not open someone else's activity for editing", () => {
    open('5');
    http.expectOne(`${url}/5`).flush({ ...activity, can_manage: false });
    expect(navigate).toHaveBeenCalledWith(['/activities']);
  });
});
