import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { HomeComponent } from './components/home/home.component';
import { AuthComponent } from './components/auth/auth.component';
import { ActivitiesDashboardComponent } from './components/activities-dashboard/activities-dashboard.component';
import { AttendanceDashboardComponent } from './components/attendance-dashboard/attendance-dashboard.component';
import { ActivitiesLogsComponent } from './components/activities-logs/activities-logs.component';
import { ParentRegistrationComponent } from './components/parent-registration/parent-registration.component';
import { ContactsComponent } from './components/contacts/contacts.component';
import { RecordAttendanceComponent } from './components/record-attendance/record-attendance.component';
import { CreateActivityComponent } from './components/create-activity/create-activity.component';
import { ViewRegistrationsComponent } from './components/view-registrations/view-registrations.component';
import { StudentsComponent } from './components/students/students.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'auth', component: AuthComponent },
  { path: 'activities', component: ActivitiesDashboardComponent },
  { path: 'activities/create', component: CreateActivityComponent, canActivate: [authGuard] },
  { path: 'students', component: StudentsComponent, canActivate: [authGuard] },
  { path: 'attendance', component: AttendanceDashboardComponent, canActivate: [authGuard] },
  { path: 'attendance/record', component: RecordAttendanceComponent, canActivate: [authGuard] },
  { path: 'logs', component: ActivitiesLogsComponent, canActivate: [authGuard] },
  { path: 'register', component: ParentRegistrationComponent },
  { path: 'registrations', component: ViewRegistrationsComponent, canActivate: [authGuard] },
  { path: 'contacts', component: ContactsComponent },
  { path: '**', redirectTo: '' }
];
