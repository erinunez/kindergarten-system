import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { MyPhotoComponent } from './my-photo.component';

describe('MyPhotoComponent', () => {
  const url = `${environment.apiUrl}/user/photo`;
  let fixture: ComponentFixture<MyPhotoComponent>;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;

  function open(role = 'parent', photo_url: string | null = '/api/user-photos/1?signature=a') {
    sessionStorage.setItem('session', JSON.stringify({ token: 't', user: { id: 1, name: 'Aina', role } }));
    TestBed.configureTestingModule({
      imports: [MyPhotoComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(MyPhotoComponent);
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url }).flush({ photo_url });
    fixture.detectChanges();
  }

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
    sessionStorage.clear();
  });

  const savedUrl = () => TestBed.inject(AuthService).getCurrentUser()!.photo_url;

  it('gets a new link to the saved photo', () => {
    open();
    expect(savedUrl()).toBe(`${environment.baseUrl}/api/user-photos/1?signature=a`);
  });

  it('uploads the chosen photo and shows it everywhere', () => {
    open();
    const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    fixture.componentInstance.change = { file, removed: false };
    fixture.componentInstance.save();
    const request = http.expectOne({ method: 'POST', url });
    expect((request.request.body as FormData).get('photo')).toEqual(file);
    request.flush({ message: 'ok', data: { id: 1, photo_url: '/api/user-photos/1?signature=b' } });
    expect(savedUrl()).toBe(`${environment.baseUrl}/api/user-photos/1?signature=b`);
    expect(navigate).toHaveBeenCalledOnceWith(['/']);
  });

  it('removes the photo', () => {
    open();
    fixture.componentInstance.change = { file: null, removed: true };
    fixture.componentInstance.save();
    http.expectOne({ method: 'DELETE', url }).flush({ message: 'ok' });
    expect(savedUrl()).toBeNull();
  });

  it('shows why the API refused the photo and stays on the page', () => {
    open();
    fixture.componentInstance.change = { file: new File(['x'], 'a.jpg', { type: 'image/jpeg' }), removed: false };
    fixture.componentInstance.save();
    http.expectOne(url).flush({ message: 'The photo field must be an image.' }, { status: 422, statusText: 'x' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('must be an image');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('tells only teachers that the photo is public', () => {
    open('teacher', null);
    expect(fixture.nativeElement.textContent).toContain('Contacts page');
  });
});
