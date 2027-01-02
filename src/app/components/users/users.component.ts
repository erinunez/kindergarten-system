import { Component, ElementRef, Injector, OnInit, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserRole, UserWithChildren } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { NO_PHOTO_CHANGE, PhotoChange } from '../../utils/photo';
import { showFirstError } from '../../utils/show-first-error';
import { AvatarComponent } from '../avatar/avatar.component';
import { ConfirmDeleteComponent } from '../confirm-delete/confirm-delete.component';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { PhotoFieldComponent } from '../photo-field/photo-field.component';

type FormMode = 'idle' | 'create' | 'edit';

@Component({
  selector: 'app-users',
  imports: [DatePipe, TitleCasePipe, FormsModule, ReactiveFormsModule, AvatarComponent, ConfirmDeleteComponent, FieldErrorComponent, PhotoFieldComponent],
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  private fb = inject(FormBuilder).nonNullable;
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private notifications = inject(NotificationService);
  private injector = inject(Injector);
  private page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly roles: UserRole[] = ['admin', 'teacher', 'parent'];

  users: UserWithChildren[] = [];
  loading = true;
  loadError = '';

  // The API returns every user at once, so filtering happens here.
  search = '';
  roleFilter = '';

  formMode: FormMode = 'idle';
  editingId: number | null = null;
  saving = false;
  error = '';
  /** The saved photo of the person being edited. */
  currentPhotoUrl: string | null = null;
  photoChange: PhotoChange = NO_PHOTO_CHANGE;

  deleteTarget: UserWithChildren | null = null;
  deleting = false;
  deleteError = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['parent' as UserRole, Validators.required],
    // Only for new users, and disabled when editing.
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.loadError = '';
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load users.');
        this.loading = false;
      },
    });
  }

  get filteredUsers(): UserWithChildren[] {
    const term = this.search.trim().toLowerCase();
    return this.users.filter(
      (u) =>
        (!this.roleFilter || u.role === this.roleFilter) &&
        [u.name, u.email].some((value) => value.toLowerCase().includes(term)),
    );
  }

  isSelf(user: UserWithChildren): boolean {
    return user.id === this.authService.getCurrentUser()?.id;
  }

  childNames(user: UserWithChildren): string {
    return user.children.map((c) => c.student_name).join(', ');
  }

  getRoleColor(role: string): string {
    const colors: { [key: string]: string } = {
      admin: 'bg-indigo-300 text-indigo-900',
      teacher: 'bg-green-300 text-green-900',
      parent: 'bg-blue-300 text-blue-900',
    };
    return colors[role] || 'bg-gray-300 text-gray-900';
  }

  openCreate() {
    this.error = '';
    this.formMode = 'create';
    this.currentPhotoUrl = null;
    this.photoChange = NO_PHOTO_CHANGE;
    this.form.reset();
    this.form.controls.role.enable();
    this.form.controls.password.enable();
  }

  openEdit(user: UserWithChildren) {
    // The form is above the list, which may have been scrolled.
    window.scrollTo(0, 0);
    this.error = '';
    this.formMode = 'edit';
    this.currentPhotoUrl = user.photo_url ?? null;
    this.photoChange = NO_PHOTO_CHANGE;
    this.editingId = user.id;
    this.form.reset({ name: user.name, email: user.email, role: user.role });
    this.form.controls.password.disable();
    // Admins cannot lock themselves out by changing their own role.
    if (this.isSelf(user)) {
      this.form.controls.role.disable();
    } else {
      this.form.controls.role.enable();
    }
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

    const isNew = this.editingId === null;
    const save$ =
      this.editingId === null
        ? this.userService.addUser(this.form.getRawValue(), this.photoChange)
        : // `value` leaves out the disabled password, and the role when it is disabled.
          this.userService.updateUser(this.editingId, this.form.value, this.photoChange);

    this.saving = true;
    save$.subscribe({
      next: (user) => {
        this.saving = false;
        if (user.id === this.authService.getCurrentUser()?.id) {
          this.authService.updateCurrentUser(user);
        }
        this.notifications.success(isNew ? 'User added.' : 'User updated.');
        this.cancelForm();
        this.loadUsers();
      },
      error: (err) => {
        this.saving = false;
        if (!applyFieldErrors(this.form, err)) {
          this.error = getErrorMessage(err, 'Could not save the user. Please try again.');
        }
        showFirstError(this.page, this.injector);
      },
    });
  }

  askDelete(user: UserWithChildren) {
    this.deleteError = '';
    this.deleteTarget = user;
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
        this.notifications.success('User deleted.');
        this.loadUsers();
      },
      error: (err) => {
        this.deleting = false;
        this.deleteError = getErrorMessage(err, 'Could not delete the user. Please try again.');
      },
    });
  }
}
