import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AttendanceService, AttendanceRecord, Child } from '../../services/attendance.service';

@Component({
  selector: 'app-record-attendance',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './record-attendance.component.html',
  styleUrl: './record-attendance.component.css'
})
export class RecordAttendanceComponent implements OnInit {
  children: Child[] = [];
  selectedChildId: string = '';
  selectedDate: Date = new Date();
  status: 'present' | 'absent' | 'late' | 'early_pickup' = 'present';
  checkInTime: string = '';
  checkOutTime: string = '';
  notes: string = '';
  success: boolean = false;
  error: string = '';

  constructor(
    private attendanceService: AttendanceService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadChildren();
    this.setDefaultTimes();
  }

  loadChildren() {
    this.attendanceService.getAllChildren().subscribe(children => {
      this.children = children;
    });
  }

  setDefaultTimes() {
    const now = new Date();
    this.checkInTime = now.toTimeString().slice(0, 5);
    this.checkOutTime = new Date(now.getTime() + 8 * 60 * 60 * 1000).toTimeString().slice(0, 5);
  }

  onSubmit() {
    if (!this.selectedChildId) {
      this.error = 'Please select a child';
      return;
    }

    const selectedChild = this.children.find(c => c.id === this.selectedChildId);
    if (!selectedChild) {
      this.error = 'Child not found';
      return;
    }

    const record: Omit<AttendanceRecord, 'id'> = {
      childId: this.selectedChildId,
      childName: selectedChild.name,
      date: this.selectedDate,
      status: this.status,
      notes: this.notes || undefined
    };

    if (this.status !== 'absent' && this.checkInTime) {
      const [hours, minutes] = this.checkInTime.split(':').map(Number);
      const checkIn = new Date(this.selectedDate);
      checkIn.setHours(hours, minutes, 0, 0);
      record.checkInTime = checkIn;
    }

    if (this.status === 'present' && this.checkOutTime) {
      const [hours, minutes] = this.checkOutTime.split(':').map(Number);
      const checkOut = new Date(this.selectedDate);
      checkOut.setHours(hours, minutes, 0, 0);
      record.checkOutTime = checkOut;
    }

    this.attendanceService.createAttendance(record).subscribe({
      next: () => {
        this.success = true;
        this.error = '';
        setTimeout(() => {
          this.router.navigate(['/attendance']);
        }, 2000);
      },
      error: (err) => {
        this.error = 'Failed to record attendance. Please try again.';
        this.success = false;
      }
    });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  onDateChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.selectedDate = new Date(target.value);
  }
}
