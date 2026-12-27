import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Attendance, AttendanceRequest, Child } from '../models/attendance';
import { AuthService } from './auth.service';
import { StudentService } from './student.service';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  private http = inject(HttpClient);
  private studentService = inject(StudentService);
  private authService = inject(AuthService);
  private attendancesUrl = `${environment.apiUrl}/attendances`;

  /** Enrolled students. Parents only get their own children. */
  getAllChildren(): Observable<Child[]> {
    const user = this.authService.getCurrentUser();
    return this.studentService.getStudents().pipe(
      map((students) =>
        students
          .filter((s) => user?.role !== 'parent' || s.parent.some((p) => p.id === user.id))
          .map((s) => ({
            id: s.id,
            name: s.student_name,
            parentName: s.parent.map((p) => p.name).join(', '),
          })),
      ),
    );
  }

  /** The records of one day (YYYY-MM-DD). Parents only get their own children. */
  getAttendances(date: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(this.attendancesUrl, { params: { attendance_date: date } });
  }

  /** A student has one record per day, so recording the same day again replaces it. */
  recordAttendance(attendance: AttendanceRequest): Observable<Attendance> {
    return this.http.post<Attendance>(this.attendancesUrl, attendance);
  }
}
