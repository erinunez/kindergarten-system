import { Component, DestroyRef, ElementRef, Injector, OnDestroy, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ATTENDANCE_STATUS_LABELS, Attendance, AttendanceStatus, Child } from '../../models/attendance';
import { AttendanceService } from '../../services/attendance.service';
import { NotificationService } from '../../services/notification.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { formatTime, toDateInputValue, toTimeInputValue } from '../../utils/date-input';
import { ACCEPTED_IMAGE_TYPES, getImageError } from '../../utils/image-file';
import { showFirstError } from '../../utils/show-first-error';
import { CameraComponent, canShowCamera } from '../camera/camera.component';
import { ChildSearchComponent } from '../child-search/child-search.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

/** Records that a child arrived, or is absent. */
@Component({
  selector: 'app-clock-in',
  imports: [ReactiveFormsModule, RouterLink, CameraComponent, ChildSearchComponent, FieldErrorComponent],
  templateUrl: './clock-in.component.html',
})
export class ClockInComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder).nonNullable;
  private attendanceService = inject(AttendanceService);
  private notifications = inject(NotificationService);
  private router = inject(Router);
  private injector = inject(Injector);
  private destroyRef = inject(DestroyRef);
  private page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly statusLabels = ATTENDANCE_STATUS_LABELS;
  readonly acceptedTypes = ACCEPTED_IMAGE_TYPES;
  readonly formatTime = formatTime;

  children: Child[] = [];
  loading = true;
  loadError = '';
  /** The day's records, to find out whether the child already has one. */
  private records: Attendance[] = [];
  private recordsRequest?: Subscription;
  recordsLoading = false;
  /** The chosen child's record of that day, which saving will change. */
  existing: Attendance | null = null;
  saving = false;
  error = '';
  photo: { file: File; previewUrl: string } | null = null;
  photoError = '';
  cameraOpen = false;
  private readonly openedAt = toTimeInputValue(new Date());

  form = this.fb.group({
    student_id: this.fb.control<number | null>(null, Validators.required),
    attendance_date: [toDateInputValue(new Date()), Validators.required],
    status: this.fb.control<AttendanceStatus>('present', Validators.required),
    check_in_time: [this.openedAt, Validators.required],
    // The same limits as the API: 30 to 45 °C, with one decimal.
    temperature: this.fb.control<number | null>(null, [
      Validators.min(30),
      Validators.max(45),
      Validators.pattern(/^\d+(\.\d)?$/),
    ]),
    notes: ['', Validators.maxLength(1000)],
  });

  ngOnInit() {
    const { student_id, attendance_date } = this.form.controls;
    student_id.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.showRecord());
    attendance_date.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadRecords());
    this.load();
  }

  ngOnDestroy() {
    this.recordsRequest?.unsubscribe();
    this.removePhoto();
  }

  /** Early pickup is chosen when clocking out, so it is only offered to a child who has it. */
  get statuses(): AttendanceStatus[] {
    return this.existing?.status === 'early_pickup'
      ? ['present', 'late', 'early_pickup', 'absent']
      : ['present', 'late', 'absent'];
  }

  load() {
    this.loading = true;
    this.loadError = '';
    this.attendanceService.getAllChildren().subscribe({
      next: (children) => {
        this.children = children;
        this.loading = false;
        this.loadRecords();
      },
      error: (err) => {
        this.loading = false;
        this.loadError = getErrorMessage(err, 'Could not load students.');
      },
    });
  }

  private loadRecords() {
    // A slow response for an earlier date must not replace the chosen one.
    this.recordsRequest?.unsubscribe();
    const date = this.form.controls.attendance_date.value;
    this.recordsLoading = date !== '';
    if (!date) return;
    this.recordsRequest = this.attendanceService.getAttendances(date).subscribe({
      next: (records) => {
        this.records = records;
        this.recordsLoading = false;
        this.showRecord();
      },
      error: (err) => {
        this.recordsLoading = false;
        this.loadError = getErrorMessage(err, 'Could not load attendance.');
      },
    });
  }

  /**
   * Fills the form with the chosen child's record, if there is one, so that
   * saving corrects it. What the user entered is kept, unless it was entered
   * for the record of another child or day.
   */
  private showRecord() {
    const { student_id, status, check_in_time, temperature, notes } = this.form.controls;
    const startOver = this.existing !== null;
    this.existing = this.records.find((record) => record.student_id === student_id.value) ?? null;
    if (startOver) {
      [status, check_in_time, temperature, notes].forEach((control) => control.markAsPristine());
      this.removePhoto();
    }

    // A child marked absent who arrives after all starts with a new arrival.
    const arrival = this.existing?.status === 'absent' ? null : this.existing;
    if (status.pristine) status.setValue(arrival?.status ?? 'present');
    if (check_in_time.pristine) check_in_time.setValue(arrival?.check_in_time ?? this.openedAt);
    if (temperature.pristine) temperature.setValue(arrival?.temperature ?? null);
    if (notes.pristine) notes.setValue(this.existing?.notes ?? '');
    this.onStatusChange();
  }

  /** An absent child has no time or temperature, so they are disabled, and not sent. */
  onStatusChange() {
    const { status, check_in_time, temperature } = this.form.controls;
    for (const control of [check_in_time, temperature]) {
      if (status.value === 'absent') {
        control.disable();
      } else {
        control.enable();
      }
    }
    if (status.value === 'absent') this.cameraOpen = false;
  }

  /** Without a camera on the page, a phone can still open its own camera app. */
  openCamera(cameraApp: HTMLInputElement) {
    this.photoError = '';
    if (canShowCamera()) {
      this.cameraOpen = true;
    } else {
      cameraApp.click();
    }
  }

  choosePhoto(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Lets the same file be chosen again after it was removed.
    input.value = '';
    if (file) this.setPhoto(file);
  }

  setPhoto(file: File) {
    this.cameraOpen = false;
    this.photoError = getImageError(file);
    if (this.photoError) return;
    this.removePhoto();
    this.photo = { file, previewUrl: URL.createObjectURL(file) };
  }

  removePhoto() {
    this.photoError = '';
    if (this.photo) URL.revokeObjectURL(this.photo.previewUrl);
    this.photo = null;
  }

  save() {
    // Until the day's records are known, saving could remove a clock-out time.
    if (this.recordsLoading) return;
    this.error = '';
    const { student_id, attendance_date, status, check_in_time, temperature, notes } = this.form.value;
    if (this.form.invalid || !student_id || !attendance_date || !status) {
      this.form.markAllAsTouched();
      showFirstError(this.page, this.injector);
      return;
    }

    const absent = status === 'absent';
    this.saving = true;
    this.attendanceService
      .recordAttendance(
        {
          student_id,
          attendance_date,
          status,
          check_in_time: check_in_time || null,
          // Saving replaces the record, so a clock-out time has to be sent again.
          check_out_time: absent ? null : (this.existing?.check_out_time ?? null),
          temperature: temperature ?? null,
          notes: notes?.trim() || null,
        },
        absent ? null : (this.photo?.file ?? null),
      )
      .subscribe({
        next: ({ student }) => {
          this.saving = false;
          this.notifications.success(`${student.student_name} ${absent ? 'marked absent' : 'clocked in'}.`);
          this.router.navigate(['/attendance']);
        },
        error: (err) => {
          this.saving = false;
          if (!applyFieldErrors(this.form, err)) {
            this.error = getErrorMessage(err, 'Could not clock in. Please try again.');
          }
          showFirstError(this.page, this.injector);
        },
      });
  }
}
