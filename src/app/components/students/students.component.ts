import { Component, ElementRef, Injector, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Student, StudentRequest } from '../../models/student';
import { NotificationService } from '../../services/notification.service';
import { StudentService } from '../../services/student.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { NO_PHOTO_CHANGE, PhotoChange } from '../../utils/photo';
import { showFirstError } from '../../utils/show-first-error';
import { AvatarComponent } from '../avatar/avatar.component';
import { ConfirmDeleteComponent } from '../confirm-delete/confirm-delete.component';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { PhotoFieldComponent } from '../photo-field/photo-field.component';

type FormMode = 'idle' | 'create' | 'edit';

@Component({
  selector: 'app-students',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, AvatarComponent, ConfirmDeleteComponent, FieldErrorComponent, PhotoFieldComponent],
  templateUrl: './students.component.html',
})
export class StudentsComponent implements OnInit {
  private fb = inject(FormBuilder).nonNullable;
  private studentService = inject(StudentService);
  private notifications = inject(NotificationService);
  private injector = inject(Injector);
  private page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  students: Student[] = [];
  loading = true;
  loadError = '';

  // The API returns every student at once, so filtering happens here.
  search = '';
  genderFilter = '';

  formMode: FormMode = 'idle';
  editingId: number | null = null;
  saving = false;
  error = '';
  /** The saved photo of the person being edited. */
  currentPhotoUrl: string | null = null;
  photoChange: PhotoChange = NO_PHOTO_CHANGE;

  deleteTarget: Student | null = null;
  deleting = false;
  deleteError = '';

  form = this.fb.group({
    student_name: ['', [Validators.required, Validators.maxLength(255)]],
    date_of_birth: ['', Validators.required],
    gender: ['', Validators.required],
    address: ['', Validators.maxLength(255)],
    enrollment_date: [''],
  });

  ngOnInit() {
    this.loadStudents();
  }

  loadStudents() {
    this.loading = true;
    this.loadError = '';
    this.studentService.getStudents().subscribe({
      next: (students) => {
        this.students = students;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load students.');
        this.loading = false;
      },
    });
  }

  get filteredStudents(): Student[] {
    const term = this.search.trim().toLowerCase();
    return this.students.filter(
      (s) =>
        (!this.genderFilter || s.gender === this.genderFilter) &&
        [s.student_name, s.address, ...s.parent.map((p) => p.name)].some((value) =>
          (value ?? '').toLowerCase().includes(term),
        ),
    );
  }

  /** The API accepts any text for gender, so include values already in use. */
  get genders(): string[] {
    return [...new Set(['Male', 'Female', ...this.students.map((s) => s.gender)])];
  }

  parentNames(student: Student): string {
    return student.parent.map((p) => p.name).join(', ');
  }

  openCreate() {
    this.error = '';
    this.formMode = 'create';
    this.currentPhotoUrl = null;
    this.photoChange = NO_PHOTO_CHANGE;
    this.form.reset();
  }

  openEdit(student: Student) {
    // The form is above the list, which may have been scrolled.
    window.scrollTo(0, 0);
    this.error = '';
    this.formMode = 'edit';
    this.currentPhotoUrl = student.photo_url ?? null;
    this.photoChange = NO_PHOTO_CHANGE;
    this.editingId = student.id;
    this.form.reset({
      student_name: student.student_name,
      date_of_birth: student.date_of_birth,
      gender: student.gender,
      address: student.address ?? '',
      enrollment_date: student.enrollment_date ?? '',
    });
  }

  cancelForm() {
    this.formMode = 'idle';
    this.editingId = null;
    this.error = '';
  }

  save() {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      showFirstError(this.page, this.injector);
      return;
    }

    const value = this.form.getRawValue();
    const request: StudentRequest = {
      ...value,
      address: value.address.trim() || null,
      enrollment_date: value.enrollment_date || null,
    };
    const isNew = this.editingId === null;
    const save$ =
      this.editingId === null
        ? this.studentService.addStudent(request, this.photoChange)
        : this.studentService.updateStudent(this.editingId, request, this.photoChange);

    this.saving = true;
    save$.subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success(isNew ? 'Student added.' : 'Student updated.');
        this.cancelForm();
        this.loadStudents();
      },
      error: (err) => {
        this.saving = false;
        if (!applyFieldErrors(this.form, err)) {
          this.error = getErrorMessage(err, 'Could not save the student. Please try again.');
        }
        showFirstError(this.page, this.injector);
      },
    });
  }

  askDelete(student: Student) {
    this.deleteError = '';
    this.deleteTarget = student;
  }

  confirmDelete() {
    if (!this.deleteTarget) {
      return;
    }
    this.deleting = true;
    this.deleteError = '';
    this.studentService.deleteStudent(this.deleteTarget.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deleteTarget = null;
        this.notifications.success('Student deleted.');
        this.loadStudents();
      },
      error: (err) => {
        this.deleting = false;
        this.deleteError = getErrorMessage(err, 'Could not delete the student. Please try again.');
      },
    });
  }
}
