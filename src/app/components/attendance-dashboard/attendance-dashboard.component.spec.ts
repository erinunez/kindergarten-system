import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { AttendanceDashboardComponent } from './attendance-dashboard.component';

describe('AttendanceDashboardComponent', () => {
  const students = [
    { id: 3, student_name: 'Aisyah', parent: [{ id: 10, name: 'Mariam' }] },
    { id: 4, student_name: 'Daniel', parent: [] },
  ];
  const record = {
    id: 1,
    student_id: 3,
    attendance_date: '2026-12-28',
    status: 'early_pickup',
    check_in_time: '08:05',
    check_out_time: null,
    temperature: 37,
    photo_url: '/api/attendance-photos/1?signature=x',
    notes: 'Dentist',
  };
  const urlFor = (date: string) => `${environment.apiUrl}/attendances?attendance_date=${date}`;
  let fixture: ComponentFixture<AttendanceDashboardComponent>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AttendanceDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function open() {
    fixture = TestBed.createComponent(AttendanceDashboardComponent);
    fixture.componentInstance.selectedDate = new Date(2026, 11, 28);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/students`).flush(students);
  }

  function chooseDate(date: string) {
    const input = page.querySelector<HTMLInputElement>('input[type="date"]')!;
    input.value = date;
    input.dispatchEvent(new Event('change'));
  }

  function rows(): string[][] {
    fixture.detectChanges();
    return Array.from(page.querySelectorAll('tbody tr')).map((row) =>
      Array.from(row.querySelectorAll('td')).slice(1).map((cell) => cell.textContent!.trim()),
    );
  }

  it('shows the saved record of each child', () => {
    open();
    http.expectOne(urlFor('2026-12-28')).flush([record]);
    expect(rows()).toEqual([
      ['Early Pickup', '08:05 AM', '-', '37.0 °C', '', 'Dentist'],
      ['Not Recorded', '-', '-', '-', '-', '-'],
    ]);
    const photo = page.querySelector<HTMLImageElement>('tbody img')!;
    expect(photo.getAttribute('src')).toBe(`${environment.baseUrl}/api/attendance-photos/1?signature=x`);
    expect(photo.alt).toBe('Attendance photo of Aisyah');
  });

  it('ignores a slow response for a date that is no longer chosen', () => {
    open();
    const slow = http.expectOne(urlFor('2026-12-28'));
    chooseDate('2026-12-29');
    expect(slow.cancelled).toBeTrue();
    http.expectOne(urlFor('2026-12-29')).flush([]);
    expect(rows().map(([status]) => status)).toEqual(['Not Recorded', 'Not Recorded']);
  });

  it('says so when attendance cannot be loaded, instead of showing it as not recorded', () => {
    open();
    http.expectOne(urlFor('2026-12-28')).flush('', { status: 500, statusText: 'Error' });
    expect(rows()).toEqual([]);
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('Could not load attendance.');
  });

  function type(text: string) {
    const input = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  const expectSearch = (text: string) =>
    http.expectOne((req) => req.url.endsWith('/students') && req.params.get('search') === text);

  const counts = () =>
    Array.from(page.querySelectorAll('.text-2xl')).map((count) => count.textContent!.trim());

  it('searches after a pause in the typing, and keeps counting the whole day', fakeAsync(() => {
    open();
    http.expectOne(urlFor('2026-12-28')).flush([record]);
    type('dan');
    tick(200);
    type('danie ');
    tick(300);
    expectSearch('danie').flush([students[1]]);
    expect(rows().length).toBe(1);
    expect(page.querySelector('tbody')!.textContent).toContain('Daniel');
    expect(counts()).toEqual(['0', '0', '0', '1']);

    type('zzz');
    tick(300);
    expectSearch('zzz').flush([]);
    fixture.detectChanges();
    expect(page.querySelector('tbody')!.textContent).toContain('No students match your search.');
  }));

  it('ignores a slow response for an earlier search', fakeAsync(() => {
    open();
    http.expectOne(urlFor('2026-12-28')).flush([]);
    type('a');
    tick(300);
    const slow = expectSearch('a');
    type('dan');
    tick(300);
    expect(slow.cancelled).toBeTrue();
    expectSearch('dan').flush([students[1]]);
    expect(rows().length).toBe(1);
  }));

  it('does not count a day before its records are loaded', () => {
    open();
    fixture.detectChanges();
    expect(counts()).toEqual(['-', '-', '-', '-']);
    http.expectOne(urlFor('2026-12-28')).flush([record]);
    fixture.detectChanges();
    expect(counts()).toEqual(['0', '0', '0', '1']);
  });

  it('shows parents only their own children', () => {
    spyOn(TestBed.inject(AuthService), 'getCurrentUser').and.returnValue({
      id: 10,
      name: 'Mariam',
      email: 'mariam@example.com',
      role: 'parent',
      created_at: '',
      updated_at: '',
    });
    open();
    http.expectOne(urlFor('2026-12-28')).flush([]);
    expect(rows().length).toBe(1);
    expect(page.textContent).not.toContain('Daniel');
  });
});
