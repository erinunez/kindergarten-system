import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AttendanceService, AttendanceRecord, Child } from '../../services/attendance.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-attendance-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './attendance-dashboard.component.html',
  styleUrl: './attendance-dashboard.component.css'
})
export class AttendanceDashboardComponent implements OnInit {
  children: Child[] = [];
  attendanceRecords: AttendanceRecord[] = [];
  selectedDate = new Date();
  loading = true;

  constructor(
    private attendanceService: AttendanceService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.attendanceService.getAllChildren().subscribe(children => {
      this.children = children;
      this.loadAttendance();
    });
  }

  loadAttendance() {
    this.attendanceService.getAttendanceRecords(this.selectedDate).subscribe(records => {
      this.attendanceRecords = records;
      this.loading = false;
    });
  }

  onDateChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.selectedDate = new Date(target.value);
    this.loadAttendance();
  }

  getAttendanceForChild(childId: string): AttendanceRecord | undefined {
    return this.attendanceRecords.find(r => r.childId === childId);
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

  formatTime(date?: Date): string {
    if (!date) return '-';
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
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
