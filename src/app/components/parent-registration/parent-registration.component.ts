import { Component, ElementRef, Injector, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RegistrationService } from '../../services/registration.service';
import { showFirstError } from '../../utils/show-first-error';

@Component({
  selector: 'app-parent-registration',
  imports: [FormsModule],
  templateUrl: './parent-registration.component.html',
})
export class ParentRegistrationComponent {
  private injector = inject(Injector);
  private page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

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

  success = false;
  error = '';

  constructor(
    private registrationService: RegistrationService,
    private router: Router
  ) {}

  onSubmit() {
    this.error = '';

    if (!this.isFormValid()) {
      this.error = 'Please fill in all required fields.';
      showFirstError(this.page, this.injector);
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
        // The message is above the form, and the button below it.
        window.scrollTo(0, 0);
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      },
      error: () => {
        this.error = 'Registration failed. Please try again.';
        showFirstError(this.page, this.injector);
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
