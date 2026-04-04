import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActivitiesService, Activity } from '../../services/activities.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-activities-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './activities-dashboard.component.html',
  styleUrl: './activities-dashboard.component.css'
})
export class ActivitiesDashboardComponent implements OnInit {
  activities: Activity[] = [];
  loading = true;

  constructor(
    private activitiesService: ActivitiesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.activitiesService.getPublicActivities().subscribe(activities => {
      this.activities = activities;
      this.loading = false;
    });
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      art: 'bg-blue-300 text-blue-900',
      music: 'bg-indigo-300 text-indigo-900',
      sports: 'bg-green-300 text-green-900',
      learning: 'bg-blue-300 text-blue-900',
      outdoor: 'bg-yellow-300 text-yellow-900'
    };
    return colors[category] || 'bg-blue-300 text-blue-900';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
