import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { MessageResponse, UpdateResponse } from '../models/api';
import { Student, StudentRequest } from '../models/student';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private http = inject(HttpClient);
  private studentsUrl = `${environment.apiUrl}/students`;

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(this.studentsUrl);
  }

  addStudent(student: StudentRequest): Observable<Student> {
    return this.http.post<Student>(this.studentsUrl, student);
  }

  updateStudent(id: number, student: Partial<StudentRequest>): Observable<Student> {
    return this.http
      .put<UpdateResponse<Student>>(`${this.studentsUrl}/${id}`, student)
      .pipe(map((response) => response.data));
  }

  deleteStudent(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.studentsUrl}/delete/${id}`);
  }
}
