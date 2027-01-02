import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { MessageResponse, UpdateResponse } from '../models/api';
import { Student, StudentRequest } from '../models/student';
import { NO_PHOTO_CHANGE, PhotoChange, postWithPhoto, putWithPhoto, withPhotoUrl } from '../utils/photo';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private http = inject(HttpClient);
  private studentsUrl = `${environment.apiUrl}/students`;

  /** With a search, only the students whose own name or parent's name contains it. */
  getStudents(search = ''): Observable<Student[]> {
    return this.http
      .get<Student[]>(this.studentsUrl, { params: search ? { search } : {} })
      .pipe(map((students) => students.map(withPhotoUrl)));
  }

  addStudent(student: StudentRequest, photo: PhotoChange = NO_PHOTO_CHANGE): Observable<Student> {
    return postWithPhoto<Student>(this.http, this.studentsUrl, student, photo).pipe(map(withPhotoUrl));
  }

  updateStudent(
    id: number,
    student: Partial<StudentRequest>,
    photo: PhotoChange = NO_PHOTO_CHANGE,
  ): Observable<Student> {
    return putWithPhoto<UpdateResponse<Student>>(
      this.http,
      `${this.studentsUrl}/${id}`,
      student,
      photo,
    ).pipe(map((response) => withPhotoUrl(response.data)));
  }

  deleteStudent(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.studentsUrl}/delete/${id}`);
  }
}
