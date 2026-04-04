import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AttendanceService } from '../../services/attendance.service';
import { RegistrationService } from '../../services/registration.service';

@Component({
  selector: 'app-parent-registration',
  imports: [CommonModule, FormsModule],
  templateUrl: './parent-registration.component.html',
  styleUrl: './parent-registration.component.css'
})
export class ParentRegistrationComponent {
  formData = {
    childName: '',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    medicalInfo: '',
    specialNeeds: ''
  };

  submitted = false;
  success = false;
  error = '';

  constructor(
    private attendanceService: AttendanceService,
    private registrationService: RegistrationService,
    private router: Router
  ) {}

  onSubmit() {
    this.submitted = true;
    this.error = '';

    if (!this.isFormValid()) {
      this.error = 'Please fill in all required fields.';
      return;
    }

    // Submit registration to registration service for admin review
    const registrationData = {
      childName: this.formData.childName,
      dateOfBirth: new Date(this.formData.dateOfBirth),
      parentName: this.formData.parentName,
      parentEmail: this.formData.parentEmail,
      parentPhone: this.formData.parentPhone || undefined,
      address: this.formData.address || undefined,
      emergencyContact: this.formData.emergencyContact || undefined,
      emergencyPhone: this.formData.emergencyPhone || undefined,
      medicalInfo: this.formData.medicalInfo || undefined,
      specialNeeds: this.formData.specialNeeds || undefined
    };

    this.registrationService.submitRegistration(registrationData).subscribe({
      next: () => {
        this.success = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      },
      error: () => {
        this.error = 'Registration failed. Please try again.';
      }
    });
  }

  isFormValid(): boolean {
    return !!(
      this.formData.childName &&
      this.formData.parentName &&
      this.formData.parentEmail &&
      this.formData.dateOfBirth
    );
  }
}
