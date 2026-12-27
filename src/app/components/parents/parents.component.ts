import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, concat, forkJoin, toArray } from 'rxjs';
import { Student } from '../../models/student';
import { UserWithChildren } from '../../models/user';
import { NotificationService } from '../../services/notification.service';
import { StudentService } from '../../services/student.service';
import { UserService } from '../../services/user.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { FieldErrorComponent } from '../field-error/field-error.component';

type Mode = 'idle' | 'create' | 'edit' | 'children';

/** Parents are users with the "parent" role, linked to students. */
@Component({
  selector: 'app-parents',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, FieldErrorComponent],
  templateUrl: './parents.component.html',
  styleUrl: './parents.component.css',
})
export class ParentsComponent implements OnInit {
  private fb = inject(FormBuilder).nonNullable;
  private userService = inject(UserService);
  private studentService = inject(StudentService);
  private notifications = inject(NotificationService);

  parents: UserWithChildren[] = [];
  students: Student[] = [];
  loading = true;
  loadError = '';

  // The API returns every user at once, so filtering happens here.
  search = '';

  mode: Mode = 'idle';
  /** The parent being edited, or whose children are being managed. */
  selectedId: number | null = null;
  saving = false;
  error = '';

  studentToLink: number | null = null;

  deleteTarget: UserWithChildren | null = null;
  deleting = false;
  deleteError = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email]],
    // Only for new parents, and disabled when editing.
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit() {
    this.loadParents();
  }

  loadParents() {
    this.loading = true;
    this.loadError = '';
    forkJoin({
      users: this.userService.getUsers(),
      students: this.studentService.getStudents(),
    }).subscribe({
      next: ({ users, students }) => {
        this.parents = users.filter((u) => u.role === 'parent');
        this.students = students;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load parents.');
        this.loading = false;
      },
    });
  }

  get filteredParents(): UserWithChildren[] {
    const term = this.search.trim().toLowerCase();
    return this.parents.filter((p) =>
      [p.name, p.email, ...p.children.map((c) => c.student_name)].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }

  get selected(): UserWithChildren | undefined {
    return this.parents.find((p) => p.id === this.selectedId);
  }

  get linkableStudents(): Student[] {
    return this.students.filter((s) => !s.parent.some((p) => p.id === this.selectedId));
  }

  childNames(parent: UserWithChildren): string {
    return parent.children.map((c) => c.student_name).join(', ');
  }

  parentNames(student: Student): string {
    return student.parent.map((p) => p.name).join(', ');
  }

  openCreate() {
    this.error = '';
    this.mode = 'create';
    this.form.reset();
    this.form.controls.password.enable();
  }

  openEdit(parent: UserWithChildren) {
    this.error = '';
    this.mode = 'edit';
    this.selectedId = parent.id;
    this.form.reset({ name: parent.name, email: parent.email });
    this.form.controls.password.disable();
  }

  openChildren(parent: UserWithChildren) {
    this.error = '';
    this.mode = 'children';
    this.selectedId = parent.id;
    this.studentToLink = null;
  }

  close() {
    this.mode = 'idle';
    this.selectedId = null;
    this.error = '';
  }

  save() {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const isNew = this.selectedId === null;
    const save$ =
      this.selectedId === null
        ? this.userService.addUser({ ...this.form.getRawValue(), role: 'parent' })
        : // `value` leaves out the disabled password.
          this.userService.updateUser(this.selectedId, this.form.value);

    this.saving = true;
    save$.subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success(isNew ? 'Parent added.' : 'Parent updated.');
        this.close();
        this.loadParents();
      },
      error: (err) => {
        this.saving = false;
        if (!applyFieldErrors(this.form, err)) {
          this.error = getErrorMessage(err, 'Could not save the parent. Please try again.');
        }
      },
    });
  }

  linkChild() {
    if (this.selectedId === null || this.studentToLink === null) {
      return;
    }
    this.saveChildren(
      this.userService.assignChild(this.selectedId, this.studentToLink),
      'Child linked.',
    );
  }

  unlinkChild(studentId: number) {
    const student = this.students.find((s) => s.id === studentId);
    if (!student) {
      return;
    }
    // The API has no unlink route, and setting parent_id replaces every parent
    // of the student. Keep the others: set the first, then link the rest again.
    const [first, ...rest] = student.parent
      .map((p) => p.id)
      .filter((id) => id !== this.selectedId);
    this.saveChildren(
      concat(
        this.studentService.updateStudent(studentId, { parent_id: first ?? null }),
        ...rest.map((id) => this.userService.assignChild(id, studentId)),
      ).pipe(toArray()),
      'Child unlinked.',
    );
  }

  askDelete(parent: UserWithChildren) {
    this.deleteError = '';
    this.deleteTarget = parent;
  }

  cancelDelete() {
    if (!this.deleting) {
      this.deleteTarget = null;
    }
  }

  confirmDelete() {
    if (!this.deleteTarget) {
      return;
    }
    this.deleting = true;
    this.deleteError = '';
    this.userService.deleteUser(this.deleteTarget.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deleteTarget = null;
        this.notifications.success('Parent deleted.');
        this.loadParents();
      },
      error: (err) => {
        this.deleting = false;
        this.deleteError = getErrorMessage(err, 'Could not delete the parent. Please try again.');
      },
    });
  }

  private saveChildren(request$: Observable<unknown>, message: string) {
    this.error = '';
    this.saving = true;
    request$.subscribe({
      next: () => {
        this.saving = false;
        this.studentToLink = null;
        this.notifications.success(message);
        this.loadParents();
      },
      error: (err) => {
        this.saving = false;
        this.error = getErrorMessage(err, 'Could not update the children. Please try again.');
        this.loadParents();
      },
    });
  }
}
