import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivitiesService, ActivityLog } from '../../services/activities.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-activities-logs',
  imports: [CommonModule, FormsModule],
  templateUrl: './activities-logs.component.html',
  styleUrl: './activities-logs.component.css'
})
export class ActivitiesLogsComponent implements OnInit {
  logs: ActivityLog[] = [];
  filteredLogs: ActivityLog[] = [];
  loading = true;
  filterBy = 'all';

  constructor(
    private activitiesService: ActivitiesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadLogs();
  }

  loadLogs() {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    
    if (user?.role === 'parent') {
      // For parents, show logs for their children only
      // In a real app, you'd filter by parent's children
      this.activitiesService.getActivityLogs().subscribe(logs => {
        this.logs = logs;
        this.applyFilter();
        this.loading = false;
      });
    } else {
      // For staff/admin, show all logs
      this.activitiesService.getActivityLogs().subscribe(logs => {
        this.logs = logs;
        this.applyFilter();
        this.loading = false;
      });
    }
  }

  applyFilter() {
    if (this.filterBy === 'all') {
      this.filteredLogs = this.logs;
    } else {
      this.filteredLogs = this.logs.filter(log => 
        log.activityId === this.filterBy
      );
    }
  }

  onFilterChange() {
    this.applyFilter();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
