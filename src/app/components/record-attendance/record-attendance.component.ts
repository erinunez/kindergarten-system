import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_LABELS,
  AttendanceStatus,
  Child,
} from '../../models/attendance';
import { AttendanceService } from '../../services/attendance.service';
import { NotificationService } from '../../services/notification.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { toDateInputValue } from '../../utils/date-input';
import { FieldErrorComponent } from '../field-error/field-error.component';

const DAY_LENGTH_HOURS = 8;

@Component({
  selector: 'app-record-attendance',
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  templateUrl: './record-attendance.component.html',
  styleUrl: './record-attendance.component.css'
})
export class RecordAttendanceComponent implements OnInit {
  private fb = inject(FormBuilder).nonNullable;
  private attendanceService = inject(AttendanceService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  readonly statuses = ATTENDANCE_STATUSES;
  readonly statusLabels = ATTENDANCE_STATUS_LABELS;

  children: Child[] = [];
  loading = true;
  loadError = '';
  saving = false;
  error = '';
  private defaultCheckOutTime = '';

  form = this.fb.group({
    student_id: this.fb.control<number | null>(null, Validators.required),
    attendance_date: [toDateInputValue(new Date()), Validators.required],
    status: this.fb.control<AttendanceStatus>('present', Validators.required),
    check_in_time: ['', Validators.required],
    check_out_time: [''],
    notes: ['', Validators.maxLength(1000)],
  });

  ngOnInit() {
    this.setDefaultTimes();
    this.loadChildren();
  }

  loadChildren() {
    this.loading = true;
    this.loadError = '';
    this.attendanceService.getAllChildren().subscribe({
      next: (children) => {
        this.children = children;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.loadError = getErrorMessage(err, 'Could not load students.');
      },
    });
  }

  /** An absent child has no times, so they are disabled, and not sent. */
  onStatusChange() {
    const { status, check_in_time, check_out_time } = this.form.controls;
    if (status.value === 'absent') {
      check_in_time.disable();
      check_out_time.disable();
    } else {
      check_in_time.enable();
      check_out_time.enable();
    }
    // The end of a full day is not when a child was picked up early, so that
    // time has to be entered. A time the user has entered is kept.
    if (check_out_time.pristine) {
      check_out_time.setValue(status.value === 'early_pickup' ? '' : this.defaultCheckOutTime);
    }
  }

  save() {
    this.error = '';
    // The API compares both times, so its message about the check-out time may
    // have been solved by changing the check-in time.
    this.form.controls.check_out_time.updateValueAndValidity();
    const { student_id, attendance_date, status, check_in_time, check_out_time, notes } = this.form.value;
    if (this.form.invalid || !student_id || !attendance_date || !status) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.attendanceService
      .recordAttendance({
        student_id,
        attendance_date,
        status,
        check_in_time: check_in_time || null,
        check_out_time: check_out_time || null,
        notes: notes?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.saving = false;
          this.notifications.success('Attendance recorded.');
          this.router.navigate(['/attendance']);
        },
        error: (err) => {
          this.saving = false;
          if (!applyFieldErrors(this.form, err)) {
            this.error = getErrorMessage(err, 'Could not record the attendance. Please try again.');
          }
        },
      });
  }

  private setDefaultTimes() {
    const now = new Date();
    const checkOut = new Date(now);
    checkOut.setHours(now.getHours() + DAY_LENGTH_HOURS);
    // Left empty late in the day, when it would fall on the next day.
    this.defaultCheckOutTime = checkOut.getDate() === now.getDate() ? toTimeInputValue(checkOut) : '';
    this.form.patchValue({
      check_in_time: toTimeInputValue(now),
      check_out_time: this.defaultCheckOutTime,
    });
  }
}

/** Formats a date for an `<input type="time">`, as HH:MM in local time. */
function toTimeInputValue(date: Date): string {
  return date.toTimeString().slice(0, 5);
}
