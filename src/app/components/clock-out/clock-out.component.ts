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
import { showFirstError } from '../../utils/show-first-error';
import { ChildSearchComponent } from '../child-search/child-search.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

/** Records that a child who clocked in was picked up. */
@Component({
  selector: 'app-clock-out',
  imports: [ReactiveFormsModule, RouterLink, ChildSearchComponent, FieldErrorComponent],
  templateUrl: './clock-out.component.html',
})
export class ClockOutComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder).nonNullable;
  private attendanceService = inject(AttendanceService);
  private notifications = inject(NotificationService);
  private router = inject(Router);
  private injector = inject(Injector);
  private destroyRef = inject(DestroyRef);
  private page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly statusLabels = ATTENDANCE_STATUS_LABELS;
  readonly formatTime = formatTime;

  private allChildren: Child[] = [];
  /** The children who clocked in that day, those still here first. */
  children: Child[] = [];
  loading = true;
  loadError = '';
  private records: Attendance[] = [];
  private recordsRequest?: Subscription;
  recordsLoading = false;
  /** The chosen child's record of that day. */
  record: Attendance | null = null;
  saving = false;
  error = '';
  private readonly openedAt = toTimeInputValue(new Date());

  form = this.fb.group({
    student_id: this.fb.control<number | null>(null, Validators.required),
    attendance_date: [toDateInputValue(new Date()), Validators.required],
    check_out_time: [this.openedAt, Validators.required],
    early_pickup: false,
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
  }

  get stillHereCount(): number {
    return this.records.filter((record) => record.check_in_time && !record.check_out_time).length;
  }

  load() {
    this.loading = true;
    this.loadError = '';
    this.attendanceService.getAllChildren().subscribe({
      next: (children) => {
        this.allChildren = children;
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
    this.showRecords([]);
    const date = this.form.controls.attendance_date.value;
    this.recordsLoading = date !== '';
    if (!date) return;
    this.recordsRequest = this.attendanceService.getAttendances(date).subscribe({
      next: (records) => {
        this.recordsLoading = false;
        this.showRecords(records);
      },
      error: (err) => {
        this.recordsLoading = false;
        this.loadError = getErrorMessage(err, 'Could not load attendance.');
      },
    });
  }

  private showRecords(records: Attendance[]) {
    this.records = records;
    const clockedIn = (out: boolean) =>
      this.allChildren.filter((child) =>
        records.some((r) => r.student_id === child.id && r.check_in_time && !!r.check_out_time === out),
      );
    this.children = [...clockedIn(false), ...clockedIn(true)];
    this.form.controls.student_id.reset();
  }

  /** Every child has their own notes and pickup, so choosing another one starts over. */
  private showRecord() {
    const { student_id, check_out_time, early_pickup, notes } = this.form.controls;
    this.record = this.records.find((record) => record.student_id === student_id.value) ?? null;
    early_pickup.reset(this.record?.status === 'early_pickup');
    notes.reset(this.record?.notes ?? '');
    if (this.record?.check_out_time) {
      check_out_time.reset(this.record.check_out_time);
    } else if (check_out_time.pristine) {
      check_out_time.setValue(this.openedAt);
    }
  }

  save() {
    this.error = '';
    const { check_out_time, early_pickup, notes } = this.form.getRawValue();
    if (this.form.invalid || !this.record) {
      this.form.markAllAsTouched();
      showFirstError(this.page, this.injector);
      return;
    }

    this.saving = true;
    this.attendanceService
      .clockOut(this.record.id, {
        status: this.statusAfter(this.record.status, early_pickup),
        check_out_time,
        notes: notes.trim() || null,
      })
      .subscribe({
        next: ({ student }) => {
          this.saving = false;
          this.notifications.success(`${student.student_name} clocked out.`);
          this.router.navigate(['/attendance']);
        },
        error: (err) => {
          this.saving = false;
          if (!applyFieldErrors(this.form, err)) {
            this.error = getErrorMessage(err, 'Could not clock out. Please try again.');
          }
          showFirstError(this.page, this.injector);
        },
      });
  }

  /** A child who was late stays late, unless they were picked up early. */
  private statusAfter(status: AttendanceStatus, earlyPickup: boolean): AttendanceStatus {
    if (earlyPickup) return 'early_pickup';
    return status === 'early_pickup' ? 'present' : status;
  }
}
