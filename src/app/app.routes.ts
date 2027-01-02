import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './guards/auth.guard';
import { HomeComponent } from './components/home/home.component';
import { AuthComponent } from './components/auth/auth.component';
import { ActivitiesDashboardComponent } from './components/activities-dashboard/activities-dashboard.component';
import { AttendanceDashboardComponent } from './components/attendance-dashboard/attendance-dashboard.component';
import { ActivitiesLogsComponent } from './components/activities-logs/activities-logs.component';
import { ParentRegistrationComponent } from './components/parent-registration/parent-registration.component';
import { ContactsComponent } from './components/contacts/contacts.component';
import { ClockInComponent } from './components/clock-in/clock-in.component';
import { ClockOutComponent } from './components/clock-out/clock-out.component';
import { CreateActivityComponent } from './components/create-activity/create-activity.component';
import { ViewRegistrationsComponent } from './components/view-registrations/view-registrations.component';
import { StudentsComponent } from './components/students/students.component';
import { ParentsComponent } from './components/parents/parents.component';
import { UsersComponent } from './components/users/users.component';
import { MyPhotoComponent } from './components/my-photo/my-photo.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'auth', component: AuthComponent, canActivate: [guestGuard] },
  { path: 'password', component: ChangePasswordComponent, canActivate: [authGuard] },
  { path: 'photo', component: MyPhotoComponent, canActivate: [authGuard] },
  { path: 'activities', component: ActivitiesDashboardComponent, canActivate: [authGuard] },
  { path: 'activities/create', component: CreateActivityComponent, canActivate: [authGuard, roleGuard('teacher')] },
  { path: 'activities/:id/edit', component: CreateActivityComponent, canActivate: [authGuard, roleGuard('teacher')] },
  { path: 'students', component: StudentsComponent, canActivate: [authGuard, roleGuard('teacher')] },
  { path: 'parents', component: ParentsComponent, canActivate: [authGuard, roleGuard('admin')] },
  { path: 'users', component: UsersComponent, canActivate: [authGuard, roleGuard('admin')] },
  { path: 'attendance', component: AttendanceDashboardComponent, canActivate: [authGuard] },
  { path: 'attendance/clock-in', component: ClockInComponent, canActivate: [authGuard, roleGuard('teacher')] },
  { path: 'attendance/clock-out', component: ClockOutComponent, canActivate: [authGuard, roleGuard('teacher')] },
  { path: 'attendance/record', redirectTo: 'attendance/clock-in' },
  { path: 'logs', component: ActivitiesLogsComponent, canActivate: [authGuard, roleGuard('admin')] },
  { path: 'register', component: ParentRegistrationComponent },
  { path: 'registrations', component: ViewRegistrationsComponent, canActivate: [authGuard, roleGuard('admin')] },
  { path: 'contacts', component: ContactsComponent },
  { path: '**', redirectTo: '' }
];
