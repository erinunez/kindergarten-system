import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AttendanceStatus } from '../../models/attendance';
import { NotificationService } from '../../services/notification.service';
import { RecordAttendanceComponent } from './record-attendance.component';

describe('RecordAttendanceComponent', () => {
  const url = `${environment.apiUrl}/attendances`;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;
  let fixture: ComponentFixture<RecordAttendanceComponent>;
  let page: HTMLElement;

  beforeEach(() => jasmine.clock().install());

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
    jasmine.clock().uninstall();
  });

  function open(now = new Date(2026, 11, 28, 8, 5)): RecordAttendanceComponent {
    jasmine.clock().mockDate(now);
    TestBed.configureTestingModule({
      imports: [RecordAttendanceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(RecordAttendanceComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/students`).flush([{ id: 3, student_name: 'Aisyah', parent: [] }]);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function chooseStatus(status: AttendanceStatus) {
    const select = page.querySelector<HTMLSelectElement>('#attendance-status')!;
    select.value = status;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('saves the record and returns to the dashboard', () => {
    const component = open();
    component.form.patchValue({ student_id: 3, notes: '  ' });
    component.save();

    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({
      student_id: 3,
      attendance_date: '2026-12-28',
      status: 'present',
      check_in_time: '08:05',
      check_out_time: '16:05',
      notes: null,
    });
    expect(navigate).not.toHaveBeenCalled();
    request.flush({ id: 1 });
    expect(navigate).toHaveBeenCalledOnceWith(['/attendance']);
  });

  function enterCheckOut(time: string) {
    const input = page.querySelector<HTMLInputElement>('#attendance-check-out')!;
    input.value = time;
    input.dispatchEvent(new Event('input'));
  }

  it('hides and does not send the times an absent child does not have', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    chooseStatus('absent');
    expect(page.querySelector('input[type="time"]')).toBeNull();
    component.save();

    const { body } = http.expectOne(url).request;
    expect(body.check_in_time).toBeNull();
    expect(body.check_out_time).toBeNull();
  });

  it('sends both times of a late child', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    chooseStatus('late');
    component.save();

    const { body } = http.expectOne(url).request;
    expect(body.check_in_time).toBe('08:05');
    expect(body.check_out_time).toBe('16:05');
  });

  it('asks for the pickup time of a child picked up early', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    chooseStatus('early_pickup');
    expect(page.querySelector<HTMLInputElement>('#attendance-check-out')!.value).toBe('');
    enterCheckOut('11:30');
    component.save();

    expect(http.expectOne(url).request.body.check_out_time).toBe('11:30');
  });

  it('keeps an entered check-out time, and restores the default one, when the status changes', () => {
    open();
    const checkOut = () => page.querySelector<HTMLInputElement>('#attendance-check-out')!.value;
    chooseStatus('early_pickup');
    chooseStatus('present');
    expect(checkOut()).toBe('16:05');
    enterCheckOut('12:00');
    chooseStatus('early_pickup');
    expect(checkOut()).toBe('12:00');
  });

  it('leaves the check-out time empty when it would fall on the next day', () => {
    const component = open(new Date(2026, 11, 28, 16, 30));
    expect(component.form.value.check_in_time).toBe('16:30');
    expect(component.form.value.check_out_time).toBe('');
  });

  it('does not send a form without a child', () => {
    open().save();
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('Child is required.');
  });

  it('shows a refused time on its field, and can save after the other time is changed', () => {
    const component = open();
    component.form.patchValue({ student_id: 3, check_in_time: '17:00' });
    component.save();
    http.expectOne(url).flush(
      { message: 'x', errors: { check_out_time: ['The check out time must be after the check in time.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('must be after the check in time');
    expect(navigate).not.toHaveBeenCalled();

    component.form.patchValue({ check_in_time: '08:00' });
    component.save();
    expect(http.expectOne(url).request.body.check_in_time).toBe('08:00');
  });

  it('shows an error when saving fails', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    component.save();
    http.expectOne(url).flush('', { status: 500, statusText: 'Error' });
    expect(component.error).toContain('Could not record the attendance');
    expect(component.saving).toBeFalse();
  });
});
