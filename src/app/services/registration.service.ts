import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface RegistrationSubmission {
  id: string;
  childName: string;
  dateOfBirth: Date;
  parentName: string;
  parentEmail: string;
  parentPhone?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  medicalInfo?: string;
  specialNeeds?: string;
  submittedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
}

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private submissions: RegistrationSubmission[] = [
    {
      id: '1',
      childName: 'Emma Johnson',
      dateOfBirth: new Date('2020-05-15'),
      parentName: 'Sarah Johnson',
      parentEmail: 'sarah@example.com',
      parentPhone: '+44 123 456 7890',
      address: '123 Main Street, London',
      emergencyContact: 'John Johnson',
      emergencyPhone: '+44 123 456 7891',
      medicalInfo: 'No known allergies',
      specialNeeds: 'None',
      submittedAt: new Date('2024-01-15'),
      status: 'approved'
    },
    {
      id: '2',
      childName: 'Liam Smith',
      dateOfBirth: new Date('2020-08-20'),
      parentName: 'Michael Smith',
      parentEmail: 'michael@example.com',
      parentPhone: '+44 123 456 7892',
      address: '456 Oak Avenue, Manchester',
      emergencyContact: 'Jane Smith',
      emergencyPhone: '+44 123 456 7893',
      medicalInfo: 'Peanut allergy',
      specialNeeds: 'Requires EpiPen',
      submittedAt: new Date('2024-01-20'),
      status: 'approved'
    },
    {
      id: '3',
      childName: 'Sophia Brown',
      dateOfBirth: new Date('2020-03-10'),
      parentName: 'Jennifer Brown',
      parentEmail: 'jennifer@example.com',
      parentPhone: '+44 123 456 7894',
      address: '789 Elm Road, Birmingham',
      emergencyContact: 'Robert Brown',
      emergencyPhone: '+44 123 456 7895',
      medicalInfo: 'Asthma - uses inhaler',
      specialNeeds: 'None',
      submittedAt: new Date('2024-01-25'),
      status: 'pending'
    }
  ];

  submitRegistration(data: Omit<RegistrationSubmission, 'id' | 'submittedAt' | 'status'>): Observable<RegistrationSubmission> {
    const submission: RegistrationSubmission = {
      ...data,
      id: Date.now().toString(),
      submittedAt: new Date(),
      status: 'pending'
    };
    this.submissions.push(submission);
    return of(submission);
  }

  getAllSubmissions(): Observable<RegistrationSubmission[]> {
    return of(this.submissions);
  }

  getSubmissionById(id: string): Observable<RegistrationSubmission | undefined> {
    return of(this.submissions.find(s => s.id === id));
  }

  updateSubmissionStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Observable<RegistrationSubmission> {
    const submission = this.submissions.find(s => s.id === id);
    if (submission) {
      submission.status = status;
      return of(submission);
    }
    throw new Error('Submission not found');
  }
}
