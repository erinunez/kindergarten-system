import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RegistrationService, RegistrationSubmission } from '../../services/registration.service';

@Component({
  selector: 'app-view-registrations',
  imports: [CommonModule, FormsModule],
  templateUrl: './view-registrations.component.html',
  styleUrl: './view-registrations.component.css'
})
export class ViewRegistrationsComponent implements OnInit {
  submissions: RegistrationSubmission[] = [];
  loading = true;
  selectedStatus: 'all' | 'pending' | 'approved' | 'rejected' = 'all';

  constructor(private registrationService: RegistrationService) {}

  ngOnInit() {
    this.loadSubmissions();
  }

  loadSubmissions() {
    this.loading = true;
    this.registrationService.getAllSubmissions().subscribe(submissions => {
      this.submissions = submissions;
      this.loading = false;
    });
  }

  getFilteredSubmissions(): RegistrationSubmission[] {
    if (this.selectedStatus === 'all') {
      return this.submissions;
    }
    return this.submissions.filter(s => s.status === this.selectedStatus);
  }

  updateStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
    this.registrationService.updateSubmissionStatus(id, status).subscribe(() => {
      this.loadSubmissions();
    });
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      pending: 'bg-yellow-300 text-yellow-900',
      approved: 'bg-green-300 text-green-900',
      rejected: 'bg-red-300 text-red-900'
    };
    return colors[status] || 'bg-gray-300 text-gray-900';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatDateTime(date: Date): string {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
