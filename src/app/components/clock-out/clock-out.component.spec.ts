import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { ClockOutComponent } from './clock-out.component';

describe('ClockOutComponent', () => {
  const url = `${environment.apiUrl}/attendances`;
  const names = ['Aisyah', 'Daniel', 'Danish', 'Wei Ling'];
  const record = (student_id: number, changes = {}) => ({
    id: student_id * 10,
    student_id,
    attendance_date: '2026-12-28',
    status: 'present',
    check_in_time: '08:05',
    check_out_time: null,
    temperature: 36.6,
    notes: null,
    photo_url: null,
    student: { id: student_id, student_name: names[student_id - 1] },
    ...changes,
  });
  const records = [
    record(1, { check_out_time: '12:00', status: 'early_pickup', notes: 'Dentist' }),
    record(2, { status: 'late' }),
    record(3, { status: 'absent', check_in_time: null, temperature: null }),
  ];
  let http: HttpTestingController;
  let navigate: jasmine.Spy;
  let fixture: ComponentFixture<ClockOutComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 28, 16, 30));
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
    jasmine.clock().uninstall();
  });

  function open(saved: object[] = records): ClockOutComponent {
    TestBed.configureTestingModule({
      imports: [ClockOutComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(ClockOutComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http
      .expectOne(`${environment.apiUrl}/students`)
      .flush(names.map((student_name, i) => ({ id: i + 1, student_name, parent: [] })));
    http.expectOne(`${url}?attendance_date=2026-12-28`).flush(saved);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function choose(component: ClockOutComponent, id: number) {
    component.form.controls.student_id.setValue(id);
    fixture.detectChanges();
  }

  it('offers only children who clocked in, those still here first', () => {
    const component = open();
    expect(component.children.map((child) => child.name)).toEqual(['Daniel', 'Aisyah']);
    expect(page.textContent).toContain('Still here: 1');
  });

  it('saves the time of now, keeps the status, and returns to the dashboard', () => {
    const component = open();
    choose(component, 2);
    expect(page.textContent).toContain('Clocked in at 08:05 AM (Late)');
    expect(page.textContent).toContain('36.6 °C');
    component.save();

    const request = http.expectOne({ method: 'PUT', url: `${url}/20` });
    expect(request.request.body).toEqual({ status: 'late', check_out_time: '16:30', notes: null });
    request.flush({ message: 'x', data: records[1] });
    expect(navigate).toHaveBeenCalledOnceWith(['/attendance']);
  });

  it('saves an early pickup', () => {
    const component = open();
    choose(component, 2);
    page.querySelector<HTMLInputElement>('#clock-out-early')!.click();
    component.save();
    expect(http.expectOne(`${url}/20`).request.body.status).toBe('early_pickup');
  });

  it('corrects an earlier clock-out, and does not take it over to another child', () => {
    const component = open();
    choose(component, 1);
    expect(page.textContent).toContain('Already clocked out at 12:00 PM');
    expect(component.form.value).toEqual(
      jasmine.objectContaining({ check_out_time: '12:00', early_pickup: true, notes: 'Dentist' }),
    );
    choose(component, 2);
    expect(component.form.value).toEqual(
      jasmine.objectContaining({ check_out_time: '16:30', early_pickup: false, notes: '' }),
    );

    choose(component, 1);
    page.querySelector<HTMLInputElement>('#clock-out-early')!.click();
    component.save();
    expect(http.expectOne(`${url}/10`).request.body.status).toBe('present');
  });

  it('clears the child when the date changes', () => {
    const component = open();
    choose(component, 2);
    component.form.controls.attendance_date.setValue('2026-12-27');
    http.expectOne(`${url}?attendance_date=2026-12-27`).flush([]);
    fixture.detectChanges();
    expect(component.form.value.student_id).toBeNull();
    expect(page.textContent).toContain('No child has clocked in on this date.');
    expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBeTrue();
  });

  it('asks for a child', () => {
    open().save();
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('Child is required.');
  });

  it('shows a refused time on its field', () => {
    const component = open();
    choose(component, 2);
    component.save();
    http.expectOne(`${url}/20`).flush(
      { message: 'x', errors: { check_out_time: ['The check out time must be after the check in time.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('must be after the check in time');
    expect(navigate).not.toHaveBeenCalled();
  });
});
