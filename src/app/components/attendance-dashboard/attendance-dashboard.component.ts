import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, Subscription, debounceTime } from 'rxjs';
import { ATTENDANCE_STATUS_LABELS, Attendance, AttendanceStatus, Child } from '../../models/attendance';
import { AttendanceService } from '../../services/attendance.service';
import { AuthService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/api-error';
import { formatTime, parseDateInput, toDateInputValue } from '../../utils/date-input';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-attendance-dashboard',
  imports: [RouterLink, AvatarComponent],
  templateUrl: './attendance-dashboard.component.html',
})
export class AttendanceDashboardComponent implements OnInit, OnDestroy {
  children: Child[] = [];
  attendanceRecords: Attendance[] = [];
  selectedDate = new Date();
  search = '';
  /** True until the children are first shown. A later search keeps the table on the page. */
  childrenLoading = true;
  searching = false;
  recordsLoading = true;
  childrenError = '';
  recordsError = '';
  readonly toDateInputValue = toDateInputValue;
  readonly formatTime = formatTime;
  readonly statusLabels = ATTENDANCE_STATUS_LABELS;
  private childrenRequest?: Subscription;
  private attendanceRequest?: Subscription;
  private searchChanges = new Subject<void>();

  constructor(
    private attendanceService: AttendanceService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    // Waits for a pause in the typing, so that not every letter is a request.
    this.searchChanges.pipe(debounceTime(300)).subscribe(() => this.loadChildren());
    this.loadData();
  }

  ngOnDestroy() {
    this.searchChanges.complete();
    this.childrenRequest?.unsubscribe();
    this.attendanceRequest?.unsubscribe();
  }

  get loading(): boolean {
    return this.childrenLoading || this.recordsLoading;
  }

  get error(): string {
    return this.childrenError || this.recordsError;
  }

  loadData() {
    this.childrenLoading = true;
    this.loadChildren();
    this.loadAttendance();
  }

  private loadChildren() {
    // A slow response for an earlier search must not replace the latest one.
    this.childrenRequest?.unsubscribe();
    this.searching = true;
    this.childrenRequest = this.attendanceService.getAllChildren(this.search.trim()).subscribe({
      next: children => {
        this.children = children;
        this.childrenError = '';
        this.childrenLoading = false;
        this.searching = false;
      },
      error: err => {
        this.childrenError = getErrorMessage(err, 'Could not load students.');
        this.childrenLoading = false;
        this.searching = false;
      }
    });
  }

  loadAttendance() {
    // A slow response for an earlier date must not replace the chosen one.
    this.attendanceRequest?.unsubscribe();
    this.recordsLoading = true;
    this.recordsError = '';
    this.attendanceRequest = this.attendanceService
      .getAttendances(toDateInputValue(this.selectedDate))
      .subscribe({
        next: records => {
          this.attendanceRecords = records;
          this.recordsLoading = false;
        },
        error: err => {
          this.recordsError = getErrorMessage(err, 'Could not load attendance.');
          this.recordsLoading = false;
        }
      });
  }

  onSearch(event: Event) {
    this.search = (event.target as HTMLInputElement).value;
    this.searchChanges.next();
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

  formatTemperature(temperature?: number | null): string {
    return temperature == null ? '-' : `${temperature.toFixed(1)} °C`;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /** Counts the whole day, whatever is searched for. A dash until the records are known. */
  countStatus(status: AttendanceStatus): number | string {
    if (this.recordsLoading || this.recordsError) return '-';
    return this.attendanceRecords.filter(r => r.status === status).length;
  }
}
