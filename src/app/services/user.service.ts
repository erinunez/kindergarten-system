import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { MessageResponse, UpdateResponse } from '../models/api';
import {
  CreateUserRequest,
  Teacher,
  UpdateUserRequest,
  User,
  UserWithChildren,
} from '../models/user';
import { NO_PHOTO_CHANGE, PhotoChange, postWithPhoto, putWithPhoto, withPhotoUrl } from '../utils/photo';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  // The API lists and creates at /user, but updates and deletes under /users.
  private userUrl = `${environment.apiUrl}/user`;
  private usersUrl = `${environment.apiUrl}/users`;

  getUsers(): Observable<UserWithChildren[]> {
    return this.http
      .get<UserWithChildren[]>(this.userUrl)
      .pipe(map((users) => users.map(withPhotoUrl)));
  }

  /** Works without logging in, unlike the rest of this service. */
  getTeachers(): Observable<Teacher[]> {
    return this.http
      .get<Teacher[]>(`${environment.apiUrl}/teachers`)
      .pipe(map((teachers) => teachers.map(withPhotoUrl)));
  }

  addUser(user: CreateUserRequest, photo: PhotoChange = NO_PHOTO_CHANGE): Observable<User> {
    return postWithPhoto<User>(this.http, this.userUrl, user, photo).pipe(map(withPhotoUrl));
  }

  updateUser(
    id: number,
    user: UpdateUserRequest,
    photo: PhotoChange = NO_PHOTO_CHANGE,
  ): Observable<User> {
    return putWithPhoto<UpdateResponse<User>>(this.http, `${this.usersUrl}/${id}`, user, photo).pipe(
      map((response) => withPhotoUrl(response.data)),
    );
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
