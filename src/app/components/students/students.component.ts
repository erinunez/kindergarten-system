import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService, Child } from '../../services/attendance.service';

import { StudentService } from '../../services/student.service';

type FormMode = 'idle' | 'create' | 'edit';

@Component({
  selector: 'app-students',
  imports: [CommonModule, FormsModule],
  templateUrl: './students.component.html',
  styleUrl: './students.component.css',
})
export class StudentsComponent implements OnInit {
  students: Child[] = [];
  loading = true;
  formMode: FormMode = 'idle';
  editingId: string | null = null;
  deleteConfirmId: string | null = null;
  error = '';

  form = {
    name: '',
    parentName: '',
    parentEmail: '',
    dateOfBirth: '',
    photoUrl: '',
  };

  studentsList: any[] = [];
  constructor(
    private attendanceService: AttendanceService,
    private student: StudentService,
  ) {}

  ngOnInit() {
    this.loadStudents();
    this.student.getStudents().subscribe((data:any) => {
      console.log('Students:', data);
    });
    // console.log(this.student.getStudents());
    // console.log(this.studentsList);
  }

  loadStudents() {
    this.loading = true;
    this.attendanceService.getAllChildren().subscribe((list) => {
      this.students = list;
      this.loading = false;
    });
  }

  openCreate() {
    this.error = '';
    this.formMode = 'create';
    this.editingId = null;
    this.resetForm();
  }

  openEdit(student: Child) {
    this.error = '';
    this.formMode = 'edit';
    this.editingId = student.id;
    this.form = {
      name: student.name,
      parentName: student.parentName,
      parentEmail: student.parentEmail,
      dateOfBirth: this.toInputDate(student.dateOfBirth),
      photoUrl: student.photoUrl ?? '',
    };
  }

  cancelForm() {
    this.formMode = 'idle';
    this.editingId = null;
    this.resetForm();
    this.error = '';
  }

  resetForm() {
    this.form = {
      name: '',
      parentName: '',
      parentEmail: '',
      dateOfBirth: '',
      photoUrl: '',
    };
  }

  save() {
    this.error = '';
    if (
      !this.form.name.trim() ||
      !this.form.parentName.trim() ||
      !this.form.parentEmail.trim() ||
      !this.form.dateOfBirth
    ) {
      this.error =
        'Please fill in name, parent name, parent email, and date of birth.';
      return;
    }

    if (this.formMode === 'create') {
      this.attendanceService
        .registerChild({
          name: this.form.name.trim(),
          parentName: this.form.parentName.trim(),
          parentEmail: this.form.parentEmail.trim(),
          dateOfBirth: new Date(this.form.dateOfBirth),
          photoUrl: this.form.photoUrl.trim() || undefined,
        })
        .subscribe({
          next: () => {
            this.loadStudents();
            this.cancelForm();
          },
          error: () => {
            this.error = 'Could not add student.';
          },
        });
      return;
    }

    if (this.formMode === 'edit' && this.editingId) {
      this.attendanceService
        .updateChild(this.editingId, {
          name: this.form.name.trim(),
          parentName: this.form.parentName.trim(),
          parentEmail: this.form.parentEmail.trim(),
          dateOfBirth: new Date(this.form.dateOfBirth),
          photoUrl: this.form.photoUrl.trim() || undefined,
        })
        .subscribe({
          next: () => {
            this.loadStudents();
            this.cancelForm();
          },
          error: () => {
            this.error = 'Could not update student.';
          },
        });
    }
  }

  askDelete(id: string) {
    this.deleteConfirmId = id;
  }

  cancelDelete() {
    this.deleteConfirmId = null;
  }

  confirmDelete() {
    if (!this.deleteConfirmId) {
      return;
    }
    this.attendanceService.deleteChild(this.deleteConfirmId).subscribe((ok) => {
      this.deleteConfirmId = null;
      if (ok) {
        this.loadStudents();
      }
    });
  }

  toInputDate(d: Date): string {
    return new Date(d).toISOString().split('T')[0];
  }

  formatDate(d: Date): string {
    return new Date(d).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}
