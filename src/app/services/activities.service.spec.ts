import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { Activity, ActivityRequest } from '../models/activity';
import { ActivitiesService } from './activities.service';

describe('ActivitiesService', () => {
  const api = environment.apiUrl;
  const request: ActivityRequest = {
    title: 'Painting',
    description: 'Fun',
    activity_date: '2026-12-28',
    category: 'art',
  };
  const saved = { ...request, id: 5, images: [{ id: 7, url: '/api/activity-images/7?signature=x' }] };
  let service: ActivitiesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ActivitiesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('puts the backend address in front of image links', () => {
    let activities: Activity[] = [];
    service.getActivities().subscribe((result) => (activities = result));
    http.expectOne(`${api}/activities`).flush([saved]);
    expect(activities[0].images[0].url).toBe(
      `${environment.baseUrl}/api/activity-images/7?signature=x`,
    );
  });

  it('sends the images as files when creating', () => {
    const image = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    service.addActivity(request, [image]).subscribe();
    const sent = http.expectOne({ method: 'POST', url: `${api}/activities` });
    const body: FormData = sent.request.body;
    expect(body.get('title')).toBe('Painting');
    expect((body.get('images[]') as File).name).toBe('a.jpg');
    expect(body.has('_method')).toBeFalse();
    sent.flush(saved);
  });

  it('updates with POST and _method=PUT, listing removed images', () => {
    service.updateActivity(5, request, [], [7, 8]).subscribe();
    const sent = http.expectOne({ method: 'POST', url: `${api}/activities/5` });
    const body: FormData = sent.request.body;
    expect(body.get('_method')).toBe('PUT');
    expect(body.getAll('removed_image_ids[]')).toEqual(['7', '8']);
    sent.flush({ message: 'ok', data: saved });
  });

  it('only filters the log when an action is chosen', () => {
    service.getActivityLogs(1, null).subscribe();
    http.expectOne(`${api}/activity-logs?page=1`).flush({ data: [] });
    service.getActivityLogs(2, 'created').subscribe();
    http.expectOne(`${api}/activity-logs?page=2&action=created`).flush({ data: [] });
  });
});
