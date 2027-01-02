import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { UpdateResponse } from '../models/api';
import { Attendance, AttendanceRequest, Child, ClockOutRequest } from '../models/attendance';
import { withPhotoUrl } from '../utils/photo';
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

  /** Enrolled students, or those a search finds. Parents only get their own children. */
  getAllChildren(search = ''): Observable<Child[]> {
    const user = this.authService.getCurrentUser();
    return this.studentService.getStudents(search).pipe(
      map((students) =>
        students
          .filter((s) => user?.role !== 'parent' || s.parent.some((p) => p.id === user.id))
          .map((s) => ({
            id: s.id,
            name: s.student_name,
            parentName: s.parent.map((p) => p.name).join(', '),
            photoUrl: s.photo_url,
          })),
      ),
    );
  }

  /** The records of one day (YYYY-MM-DD). Parents only get their own children. */
  getAttendances(date: string): Observable<Attendance[]> {
    return this.http
      .get<Attendance[]>(this.attendancesUrl, { params: { attendance_date: date } })
      .pipe(map((attendances) => attendances.map(withPhotoUrl)));
  }

  /**
   * A student has one record per day, so recording the same day again replaces
   * it. Its photo is kept when no new one is sent, unless the child is absent.
   */
  recordAttendance(attendance: AttendanceRequest, photo: File | null): Observable<Attendance> {
    return this.http
      .post<Attendance>(this.attendancesUrl, toFormData(attendance, photo))
      .pipe(map(withPhotoUrl));
  }

  /** Changes only these fields, so the time, temperature and photo of clocking in are kept. */
  clockOut(id: number, changes: ClockOutRequest): Observable<Attendance> {
    return this.http
      .put<UpdateResponse<Attendance>>(`${this.attendancesUrl}/${id}`, changes)
      .pipe(map((response) => withPhotoUrl(response.data)));
  }
}

/** Form data has no null, so empty fields are left out. */
function toFormData(attendance: AttendanceRequest, photo: File | null): FormData {
  const body = new FormData();
  Object.entries(attendance).forEach(([field, value]) => {
    if (value !== null) body.append(field, String(value));
  });
  if (photo) body.append('photo', photo);
  return body;
}
