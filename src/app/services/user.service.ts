import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { MessageResponse, UpdateResponse } from '../models/api';
import {
  CreateUserRequest,
  UpdateUserRequest,
  User,
  UserWithChildren,
} from '../models/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  // The API lists and creates at /user, but updates and deletes under /users.
  private userUrl = `${environment.apiUrl}/user`;
  private usersUrl = `${environment.apiUrl}/users`;

  getUsers(): Observable<UserWithChildren[]> {
    return this.http.get<UserWithChildren[]>(this.userUrl);
  }

  addUser(user: CreateUserRequest): Observable<User> {
    return this.http.post<User>(this.userUrl, user);
  }

  updateUser(id: number, user: UpdateUserRequest): Observable<User> {
    return this.http
      .put<UpdateResponse<User>>(`${this.usersUrl}/${id}`, user)
      .pipe(map((response) => response.data));
  }

  deleteUser(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.usersUrl}/delete/${id}`);
  }

  /** Links a student to a parent, keeping any other parents already linked. */
  assignChild(parentId: number, studentId: number): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(
      `${environment.apiUrl}/parents/${parentId}/children`,
      { student_id: studentId },
    );
  }
}
