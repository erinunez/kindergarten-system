import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ATTENDANCE_STATUS_LABELS, Attendance, Child } from '../../models/attendance';
import { AttendanceService } from '../../services/attendance.service';
import { AuthService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/api-error';
import { parseDateInput, toDateInputValue } from '../../utils/date-input';

@Component({
  selector: 'app-attendance-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './attendance-dashboard.component.html',
  styleUrl: './attendance-dashboard.component.css'
})
export class AttendanceDashboardComponent implements OnInit, OnDestroy {
  children: Child[] = [];
  attendanceRecords: Attendance[] = [];
  selectedDate = new Date();
  loading = true;
  error = '';
  readonly toDateInputValue = toDateInputValue;
  readonly statusLabels = ATTENDANCE_STATUS_LABELS;
  private attendanceRequest?: Subscription;

  constructor(
    private attendanceService: AttendanceService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.attendanceRequest?.unsubscribe();
  }

  loadData() {
    this.loading = true;
    this.error = '';
    this.attendanceService.getAllChildren().subscribe({
      next: children => {
        this.children = children;
        this.loadAttendance();
      },
      error: err => {
        this.error = getErrorMessage(err, 'Could not load students.');
        this.loading = false;
      }
    });
  }

  loadAttendance() {
    // A slow response for an earlier date must not replace the chosen one.
    this.attendanceRequest?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.attendanceRequest = this.attendanceService
      .getAttendances(toDateInputValue(this.selectedDate))
      .subscribe({
        next: records => {
          this.attendanceRecords = records;
          this.loading = false;
        },
        error: err => {
          this.error = getErrorMessage(err, 'Could not load attendance.');
          this.loading = false;
        }
      });
  }

  onDateChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const date = parseDateInput(target.value);
    if (!date) {
      // A date is required, so a cleared picker goes back to the current one.
      target.value = toDateInputValue(this.selectedDate);
      return;
    }
    this.selectedDate = date;
    this.loadAttendance();
  }

  getAttendanceForChild(childId: number): Attendance | undefined {
    return this.attendanceRecords.find(r => r.student_id === childId);
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      present: 'bg-green-300 text-green-900',
      absent: 'bg-red-300 text-red-900',
      late: 'bg-yellow-300 text-yellow-900',
      early_pickup: 'bg-blue-300 text-blue-900'
    };
    return colors[status] || 'bg-blue-300 text-blue-900';
  }

  /** Shows HH:MM as, for example, 08:05 AM. */
  formatTime(time?: string | null): string {
    if (!time) return '-';
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getPresentCount(): number {
    return this.attendanceRecords.filter(r => r.status === 'present').length;
  }

  getAbsentCount(): number {
    return this.attendanceRecords.filter(r => r.status === 'absent').length;
  }

  getLateCount(): number {
    return this.attendanceRecords.filter(r => r.status === 'late').length;
  }

  getEarlyPickupCount(): number {
    return this.attendanceRecords.filter(r => r.status === 'early_pickup').length;
  }

  getEarlyCount(): number {
    return this.getEarlyPickupCount();
  }
}
