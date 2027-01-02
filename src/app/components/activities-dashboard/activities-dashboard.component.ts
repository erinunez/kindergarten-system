import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Activity } from '../../models/activity';
import { ActivitiesService } from '../../services/activities.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { getCategoryStyle } from '../../utils/activity-category';
import { getErrorMessage } from '../../utils/api-error';
import { ActivityDetailsComponent } from '../activity-details/activity-details.component';
import { ConfirmDeleteComponent } from '../confirm-delete/confirm-delete.component';

@Component({
  selector: 'app-activities-dashboard',
  imports: [DatePipe, TitleCasePipe, RouterLink, ActivityDetailsComponent, ConfirmDeleteComponent],
  templateUrl: './activities-dashboard.component.html',
})
export class ActivitiesDashboardComponent implements OnInit {
  private activitiesService = inject(ActivitiesService);
  private notifications = inject(NotificationService);
  authService = inject(AuthService);
  getCategoryStyle = getCategoryStyle;

  activities: Activity[] = [];
  loading = true;
  loadError = '';

  detailsTarget: Activity | null = null;

  deleteTarget: Activity | null = null;
  deleting = false;
  deleteError = '';

  ngOnInit() {
    this.loadActivities();
  }

  loadActivities() {
    this.loading = true;
    this.loadError = '';
    this.activitiesService.getActivities().subscribe({
      next: (activities) => {
        this.activities = activities;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load activities.');
        this.loading = false;
      },
    });
  }

  askDelete(activity: Activity) {
    this.deleteError = '';
    this.deleteTarget = activity;
  }

  confirmDelete() {
    if (!this.deleteTarget) {
      return;
    }
    this.deleting = true;
    this.deleteError = '';
    this.activitiesService.deleteActivity(this.deleteTarget.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deleteTarget = null;
        this.notifications.success('Activity deleted.');
        this.loadActivities();
      },
      error: (err) => {
        this.deleting = false;
        this.deleteError = getErrorMessage(err, 'Could not delete the activity. Please try again.');
      },
    });
  }
}
