import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ContactsComponent } from './contacts.component';

describe('ContactsComponent', () => {
  let fixture: ComponentFixture<ContactsComponent>;
  let http: HttpTestingController;

  const text = () => (fixture.nativeElement as HTMLElement).textContent;
  const teachersRequest = () => http.expectOne(`${environment.apiUrl}/teachers`);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ContactsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ContactsComponent);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the teachers from the API and no message form', () => {
    teachersRequest().flush([
      { id: 2, name: 'Aina' },
      { id: 5, name: 'Siti' },
    ]);
    fixture.detectChanges();

    expect(text()).toContain('Aina');
    expect(text()).toContain('Siti');
    expect(text()).not.toContain('Send us a Message');
  });

  it('shows the photo of a teacher who has one', () => {
    teachersRequest().flush([
      { id: 2, name: 'Aina', photo_url: null },
      { id: 5, name: 'Siti', photo_url: '/api/user-photos/5?signature=x' },
    ]);
    fixture.detectChanges();
    const photos = (fixture.nativeElement as HTMLElement).querySelectorAll('img');
    expect(Array.from(photos).map((photo) => photo.getAttribute('src'))).toEqual([
      `${environment.baseUrl}/api/user-photos/5?signature=x`,
    ]);
  });

  it('says so when there are no teachers yet', () => {
    teachersRequest().flush([]);
    fixture.detectChanges();
    expect(text()).toContain('Our teachers will be listed here soon.');
  });

  it('keeps the address visible when the team cannot be loaded', () => {
    teachersRequest().flush({}, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(text()).toContain('Could not load our team.');
    expect(text()).toContain('Address');
  });
});
