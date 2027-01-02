import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { StudentService } from './student.service';
import { UserService } from './user.service';

describe('StudentService and UserService', () => {
  const base = environment.apiUrl;
  const student = {
    student_name: 'Mariam',
    date_of_birth: '2021-06-30',
    gender: 'Female',
    address: null,
    enrollment_date: null,
  };
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uses the student routes the backend exposes', () => {
    const service = TestBed.inject(StudentService);
    service.getStudents().subscribe();
    service.addStudent(student).subscribe();
    service.deleteStudent(7).subscribe();

    http.expectOne({ method: 'GET', url: `${base}/students` });
    expect(http.expectOne({ method: 'POST', url: `${base}/students` }).request.body).toEqual(student);
    http.expectOne({ method: 'DELETE', url: `${base}/students/delete/7` });
  });

  it('lets the backend search the students', () => {
    TestBed.inject(StudentService).getStudents('Nur & Ali').subscribe();
    const { request } = http.expectOne((req) => req.url === `${base}/students`);
    expect(request.params.get('search')).toBe('Nur & Ali');
  });

  it('unwraps the updated student', () => {
    let result: unknown;
    TestBed.inject(StudentService).updateStudent(7, student).subscribe((s) => (result = s));
    http
      .expectOne({ method: 'PUT', url: `${base}/students/7` })
      .flush({ message: 'ok', data: { id: 7 } });
    expect(result).toEqual({ id: 7 });
  });

  it('sends a new photo as form data, and clears empty fields', () => {
    const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    let result: unknown;
    TestBed.inject(StudentService)
      .updateStudent(7, student, { file, removed: false })
      .subscribe((s) => (result = s.photo_url));
    const request = http.expectOne({ method: 'POST', url: `${base}/students/7` });
    const body = request.request.body as FormData;
    expect(body.get('_method')).toBe('PUT');
    expect(body.get('photo')).toEqual(file);
    expect(body.get('student_name')).toBe('Mariam');
    expect(body.get('address')).toBe('');
    request.flush({ message: 'ok', data: { id: 7, photo_url: '/api/student-photos/7?signature=x' } });
    expect(result).toBe(`${environment.baseUrl}/api/student-photos/7?signature=x`);
  });

  it('asks the API to remove a photo', () => {
    TestBed.inject(UserService).updateUser(3, { name: 'B' }, { file: null, removed: true }).subscribe();
    const request = http.expectOne({ method: 'PUT', url: `${base}/users/3` });
    expect(request.request.body).toEqual({ name: 'B', remove_photo: true });
  });

  it('uses the user routes the backend exposes', () => {
    const service = TestBed.inject(UserService);
    let result: unknown;
    service.getUsers().subscribe();
    service.addUser({ name: 'A', email: 'a@example.com', role: 'teacher', password: 'long-enough' }).subscribe();
    service.updateUser(3, { name: 'B' }).subscribe((u) => (result = u));
    service.deleteUser(3).subscribe();

    http.expectOne({ method: 'GET', url: `${base}/user` });
    http.expectOne({ method: 'POST', url: `${base}/user` });
    http.expectOne({ method: 'PUT', url: `${base}/users/3` }).flush({ message: 'ok', data: { id: 3 } });
    http.expectOne({ method: 'DELETE', url: `${base}/users/delete/3` });
    expect(result).toEqual({ id: 3 });
  });
});
