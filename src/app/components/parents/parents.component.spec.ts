import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { ParentsComponent } from './parents.component';

describe('ParentsComponent', () => {
  const api = environment.apiUrl;
  const users = [
    { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin', children: [] },
    { id: 2, name: 'Mum', email: 'mum@example.com', role: 'parent', children: [{ id: 9, student_name: 'Adam' }] },
    { id: 3, name: 'Dad', email: 'dad@example.com', role: 'parent', children: [] },
  ];
  let http: HttpTestingController;
  let component: ParentsComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ParentsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    component = TestBed.createComponent(ParentsComponent).componentInstance;
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(NotificationService).dismiss();
  });

  function load(studentParentIds: number[] = [2]) {
    http.expectOne(`${api}/user`).flush(users);
    http.expectOne(`${api}/students`).flush([
      { id: 9, student_name: 'Adam', parent: studentParentIds.map((id) => ({ id, name: `P${id}` })) },
    ]);
  }

  it('lists only parents and searches by child name', () => {
    component.ngOnInit();
    load();
    expect(component.parents.map((p) => p.name)).toEqual(['Mum', 'Dad']);
    component.search = 'adam';
    expect(component.filteredParents.map((p) => p.name)).toEqual(['Mum']);
  });

  it('creates users with the parent role', () => {
    component.openCreate();
    component.form.setValue({ name: 'New', email: 'new@example.com', password: 'long-enough' });
    component.save();
    const request = http.expectOne({ method: 'POST', url: `${api}/user` });
    expect(request.request.body).toEqual({
      name: 'New',
      email: 'new@example.com',
      password: 'long-enough',
      role: 'parent',
    });
    request.flush({ id: 4 });
    load();
  });

  it('does not ask for or send a password when editing', () => {
    component.ngOnInit();
    load();
    component.openEdit(component.parents[0]);
    component.save();
    const request = http.expectOne({ method: 'PUT', url: `${api}/users/2` });
    expect(request.request.body).toEqual({ name: 'Mum', email: 'mum@example.com' });
    request.flush({ message: 'ok', data: users[1] });
    load();
  });

  it('clears the parent when unlinking the only one', () => {
    component.ngOnInit();
    load([2]);
    component.openChildren(component.parents[0]);
    component.unlinkChild(9);
    const request = http.expectOne({ method: 'PUT', url: `${api}/students/9` });
    expect(request.request.body).toEqual({ parent_id: null });
    request.flush({ data: {} });
    load([]);
  });

  it('keeps every other parent when unlinking one', () => {
    component.ngOnInit();
    load([2, 3, 5]);
    component.openChildren(component.parents[0]);
    component.unlinkChild(9);
    const update = http.expectOne({ method: 'PUT', url: `${api}/students/9` });
    expect(update.request.body).toEqual({ parent_id: 3 });
    update.flush({ data: {} });
    const relink = http.expectOne({ method: 'POST', url: `${api}/parents/5/children` });
    expect(relink.request.body).toEqual({ student_id: 9 });
    relink.flush({ message: 'ok' });
    load([3, 5]);
  });
});
