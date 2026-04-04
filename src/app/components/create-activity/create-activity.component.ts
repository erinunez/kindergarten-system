import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ActivitiesService, Activity } from '../../services/activities.service';

@Component({
  selector: 'app-create-activity',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-activity.component.html',
  styleUrl: './create-activity.component.css'
})
export class CreateActivityComponent {
  title: string = '';
  description: string = '';
  date: Date = new Date();
  category: 'art' | 'music' | 'sports' | 'learning' | 'outdoor' = 'art';
  imageUrl: string = '';
  success: boolean = false;
  error: string = '';

  constructor(
    private activitiesService: ActivitiesService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.title.trim()) {
      this.error = 'Please enter an activity title';
      return;
    }

    if (!this.description.trim()) {
      this.error = 'Please enter an activity description';
      return;
    }

    const activity: Omit<Activity, 'id'> = {
      title: this.title.trim(),
      description: this.description.trim(),
      date: this.date,
      category: this.category,
      imageUrl: this.imageUrl.trim() || undefined
    };

    this.activitiesService.createActivity(activity).subscribe({
      next: () => {
        this.success = true;
        this.error = '';
        setTimeout(() => {
          this.router.navigate(['/activities']);
        }, 2000);
      },
      error: (err) => {
        this.error = 'Failed to create activity. Please try again.';
        this.success = false;
      }
    });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  onDateChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.date = new Date(target.value);
  }
}
