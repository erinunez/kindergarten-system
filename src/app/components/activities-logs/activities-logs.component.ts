import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivityAction, ActivityLog } from '../../models/activity';
import { ActivitiesService } from '../../services/activities.service';
import { getErrorMessage } from '../../utils/api-error';

/** Shows admins who created, updated and deleted each activity. */
@Component({
  selector: 'app-activities-logs',
  imports: [DatePipe, TitleCasePipe, FormsModule],
  templateUrl: './activities-logs.component.html',
  styleUrl: './activities-logs.component.css'
})
export class ActivitiesLogsComponent implements OnInit {
  private activitiesService = inject(ActivitiesService);

  logs: ActivityLog[] = [];
  page = 1;
  lastPage = 1;
  total = 0;
  action: ActivityAction | null = null;
  loading = true;
  loadError = '';

  ngOnInit() {
    this.loadLogs(1);
  }

  loadLogs(page: number) {
    this.loading = true;
    this.loadError = '';
    this.activitiesService.getActivityLogs(page, this.action).subscribe({
      next: (result) => {
        this.logs = result.data;
        this.page = result.current_page;
        this.lastPage = result.last_page;
        this.total = result.total;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load the activity log.');
        this.loading = false;
      },
    });
  }

  getActionColor(action: ActivityAction): string {
    const colors: Record<ActivityAction, string> = {
      created: 'bg-green-200 text-green-900',
      updated: 'bg-blue-200 text-blue-900',
      deleted: 'bg-red-200 text-red-900',
    };
    return colors[action];
  }
}
