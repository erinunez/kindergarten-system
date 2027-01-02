import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Attendance, AttendanceStatus } from '../../models/attendance';
import { NotificationService } from '../../services/notification.service';
import { CameraComponent } from '../camera/camera.component';
import { ClockInComponent } from './clock-in.component';

describe('ClockInComponent', () => {
  const url = `${environment.apiUrl}/attendances`;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;
  let fixture: ComponentFixture<ClockInComponent>;
  let page: HTMLElement;

  beforeEach(() => jasmine.clock().install());

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
    jasmine.clock().uninstall();
  });

  function open(now = new Date(2026, 11, 28, 8, 5), records: Partial<Attendance>[] = []): ClockInComponent {
    jasmine.clock().mockDate(now);
    TestBed.configureTestingModule({
      imports: [ClockInComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(ClockInComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/students`).flush([
      { id: 3, student_name: 'Aisyah', parent: [] },
      { id: 4, student_name: 'Daniel', parent: [{ id: 10, name: 'Mariam' }] },
      { id: 5, student_name: 'Danish', parent: [] },
    ]);
    http.expectOne(`${url}?attendance_date=2026-12-28`).flush(records);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function chooseStatus(status: AttendanceStatus) {
    const select = page.querySelector<HTMLSelectElement>('#clock-in-status')!;
    select.value = status;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  /** The fields of the request that was sent. */
  function sent(): Record<string, FormDataEntryValue> {
    const fields: Record<string, FormDataEntryValue> = {};
    (http.expectOne({ method: 'POST', url }).request.body as FormData).forEach((value, name) => (fields[name] = value));
    return fields;
  }

  it('saves the record and returns to the dashboard', () => {
    const component = open();
    component.form.patchValue({ student_id: 3, notes: '  ' });
    component.save();

    const request = http.expectOne({ method: 'POST', url });
    expect(navigate).not.toHaveBeenCalled();
    request.flush({ id: 1, photo_url: null, student: { id: 3, student_name: 'Aisyah' } });
    expect(navigate).toHaveBeenCalledOnceWith(['/attendance']);
  });

  it('starts with today, and leaves empty fields out', () => {
    const component = open(new Date(2026, 11, 28, 0, 5));
    expect(page.querySelector<HTMLInputElement>('#clock-in-date')!.value).toBe('2026-12-28');
    component.form.patchValue({ student_id: 3, notes: '  ' });
    component.save();

    expect(sent()).toEqual({
      student_id: '3',
      attendance_date: '2026-12-28',
      status: 'present',
      check_in_time: '00:05',
    });
  });

  function choosePhoto(file: File) {
    const input = page.querySelector<HTMLInputElement>('#clock-in-photo')!;
    const files = new DataTransfer();
    files.items.add(file);
    input.files = files.files;
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('sends the temperature and the photo', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    const temperature = page.querySelector<HTMLInputElement>('#clock-in-temperature')!;
    temperature.value = '36.5';
    temperature.dispatchEvent(new Event('input'));
    choosePhoto(new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    expect(page.querySelector('img')!.alt).toBe('a.jpg');
    component.save();

    const body = sent();
    expect(body['temperature']).toBe('36.5');
    expect((body['photo'] as File).name).toBe('a.jpg');
  });

  it('refuses a file that is not a photo, and can remove a chosen one', () => {
    const component = open();
    choosePhoto(new File(['x'], 'a.pdf', { type: 'application/pdf' }));
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('a.pdf is not a JPG, PNG or WebP image.');
    expect(component.photo).toBeNull();

    choosePhoto(new File(['x'], 'a.png', { type: 'image/png' }));
    expect(page.querySelector('[role="alert"]')).toBeNull();
    component.removePhoto();
    fixture.detectChanges();
    expect(page.querySelector('img')).toBeNull();
  });

  function clickButton(text: string) {
    Array.from(page.querySelectorAll('button')).find((b) => b.textContent!.trim() === text)!.click();
    fixture.detectChanges();
  }

  it('sends a photo taken with the camera', () => {
    spyOn(navigator.mediaDevices, 'getUserMedia').and.returnValue(new Promise(() => {}));
    const component = open();
    component.form.patchValue({ student_id: 3 });
    clickButton('Use camera');
    const camera = fixture.debugElement.query(By.directive(CameraComponent)).componentInstance as CameraComponent;
    camera.taken.emit(new File(['x'], 'camera-photo.jpg', { type: 'image/jpeg' }));
    fixture.detectChanges();
    expect(page.querySelector('app-camera')).toBeNull();
    expect(page.querySelector('img')!.alt).toBe('camera-photo.jpg');
    component.save();
    expect((sent()['photo'] as File).name).toBe('camera-photo.jpg');
  });

  it('closes the camera for an absent child', () => {
    spyOn(navigator.mediaDevices, 'getUserMedia').and.returnValue(new Promise(() => {}));
    open();
    clickButton('Use camera');
    expect(page.querySelector('app-camera')).not.toBeNull();
    chooseStatus('absent');
    chooseStatus('present');
    expect(page.querySelector('app-camera')).toBeNull();
  });

  it("opens the phone's camera app when the page cannot show the camera", () => {
    spyOnProperty(navigator, 'mediaDevices').and.returnValue(undefined as unknown as MediaDevices);
    open();
    const cameraApp = page.querySelector<HTMLInputElement>('input[capture="environment"]')!;
    const click = spyOn(cameraApp, 'click');
    clickButton('Use camera');
    expect(click).toHaveBeenCalled();
    expect(page.querySelector('app-camera')).toBeNull();
  });

  it('does not send a temperature that the API would refuse', () => {
    const component = open();
    for (const [temperature, message] of [
      [29.9, 'at least 30'],
      [98.6, 'at most 45'],
      [36.55, 'not valid'],
    ] as const) {
      component.form.patchValue({ student_id: 3, temperature });
      component.save();
      fixture.detectChanges();
      expect(page.querySelector('[role="alert"]')!.textContent).toContain(message);
    }
  });

  function searchBox(): HTMLInputElement {
    return page.querySelector<HTMLInputElement>('#clock-in-student')!;
  }

  function type(text: string) {
    searchBox().dispatchEvent(new Event('focus'));
    searchBox().value = text;
    searchBox().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function press(key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    searchBox().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  const options = () => Array.from(page.querySelectorAll<HTMLElement>('[role="option"]'));
  const names = () => options().map((option) => option.textContent!.trim());

  it('finds a child by part of the name, and chooses it with a click', () => {
    const component = open();
    type('DAN');
    expect(names()).toEqual(['Daniel (Mariam)', 'Danish']);
    options()[1].click();
    fixture.detectChanges();
    expect(component.form.value.student_id).toBe(5);
    expect(searchBox().value).toBe('Danish');
    expect(options()).toEqual([]);
  });

  it('chooses a child with the keyboard, without submitting the form', () => {
    const component = open();
    type('dan');
    press('ArrowDown');
    press('ArrowDown');
    expect(press('Enter').defaultPrevented).toBeTrue();
    expect(component.form.value.student_id).toBe(5);
    expect(press('Enter').defaultPrevented).toBeFalse();
  });

  it('selects the chosen name when clicked, so that typing replaces it', () => {
    open();
    type('Aisyah');
    press('Enter');
    searchBox().click();
    expect([searchBox().selectionStart, searchBox().selectionEnd]).toEqual([0, 'Aisyah'.length]);
  });

  it('says so when no child matches', () => {
    open();
    type('zzz');
    expect(names()).toEqual([]);
    expect(page.querySelector('[role="listbox"]')!.textContent).toContain('No students match your search.');
  });

  it('does not keep the earlier child, or unused text, when the name is changed', () => {
    const component = open();
    type('Aisyah');
    press('Enter');
    expect(component.form.value.student_id).toBe(3);
    type('Aisy');
    expect(component.form.value.student_id).toBeNull();
    searchBox().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(searchBox().value).toBe('');
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('Child is required.');
  });

  it('hides and does not send the time, temperature and photo an absent child does not have', () => {
    const component = open();
    component.form.patchValue({ student_id: 3, temperature: 36.5 });
    choosePhoto(new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    chooseStatus('absent');
    expect(page.querySelector('input[type="time"], input[type="number"], input[type="file"]')).toBeNull();
    component.save();

    expect(sent()).toEqual({ student_id: '3', attendance_date: '2026-12-28', status: 'absent' });
  });

  it('does not send a form without a child', () => {
    const scroll = spyOn(Element.prototype, 'scrollIntoView');
    open().save();
    fixture.detectChanges();
    expect(scroll.calls.mostRecent().object as unknown).toBe(page.querySelector('[role="alert"]')!);
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('Child is required.');
  });

  const saved: Partial<Attendance> = {
    id: 1,
    student_id: 3,
    status: 'late',
    check_in_time: '09:30',
    check_out_time: '16:00',
    temperature: 36.6,
    notes: 'Bus',
    photo_url: '/x',
  };

  it('has no clock-out time or early pickup', () => {
    open();
    expect(page.querySelectorAll('input[type="time"]').length).toBe(1);
    expect(page.querySelector('#clock-in-status')!.textContent).not.toContain('Early Pickup');
  });

  it('corrects an earlier record without removing its clock-out time', () => {
    const component = open(undefined, [saved]);
    type('Aisyah');
    press('Enter');
    expect(page.textContent).toContain('Already clocked in at 09:30 AM');
    expect(page.textContent).toContain('A photo is already saved.');
    component.form.controls.temperature.setValue(37.5);
    component.save();
    expect(sent()).toEqual({
      student_id: '3',
      attendance_date: '2026-12-28',
      status: 'late',
      check_in_time: '09:30',
      check_out_time: '16:00',
      temperature: '37.5',
      notes: 'Bus',
    });
  });

  it("does not take one child's record over to another child", () => {
    const component = open(undefined, [saved]);
    component.form.controls.student_id.setValue(3);
    component.form.controls.notes.setValue('Bus was late');
    component.form.controls.notes.markAsDirty();
    component.form.controls.student_id.setValue(4);
    expect(component.form.getRawValue()).toEqual({
      student_id: 4,
      attendance_date: '2026-12-28',
      status: 'present',
      check_in_time: '08:05',
      temperature: null,
      notes: '',
    });
  });

  it('keeps what was entered before choosing a child', () => {
    const component = open();
    component.form.controls.temperature.setValue(36.9);
    component.form.controls.temperature.markAsDirty();
    component.form.controls.student_id.setValue(4);
    expect(component.form.value.temperature).toBe(36.9);
  });

  it('starts a new arrival for a child who was marked absent', () => {
    const component = open(undefined, [{ id: 1, student_id: 3, status: 'absent', check_in_time: null, check_out_time: null, temperature: null, notes: null }]);
    component.form.controls.student_id.setValue(3);
    fixture.detectChanges();
    expect(page.textContent).toContain('Already marked absent.');
    expect(component.form.value.status).toBe('present');
    expect(component.form.value.check_in_time).toBe('08:05');
  });

  it("does not save before the chosen day's records are known", () => {
    const component = open();
    component.form.patchValue({ student_id: 3, attendance_date: '2026-12-27' });
    component.save();
    http.expectNone({ method: 'POST', url });
    http.expectOne(`${url}?attendance_date=2026-12-27`).flush([{ ...saved, attendance_date: '2026-12-27' }]);
    expect(component.form.value.check_in_time).toBe('09:30');
  });

  it('shows an error when saving fails', () => {
    const component = open();
    component.form.patchValue({ student_id: 3 });
    component.save();
    http.expectOne(url).flush('', { status: 500, statusText: 'Error' });
    expect(component.error).toContain('Could not clock in');
    expect(component.saving).toBeFalse();
  });
});
