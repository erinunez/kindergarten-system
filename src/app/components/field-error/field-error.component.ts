import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Validation message for one form field, shown once it has been touched. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (control.touched && message) {
      <p class="text-sm text-red-700 mt-1" role="alert">{{ message }}</p>
    }
  `,
})
export class FieldErrorComponent {
  @Input({ required: true }) control!: AbstractControl;
  @Input({ required: true }) label!: string;

  get message(): string {
    const errors = this.control.errors;
    if (!errors) return '';
    if (errors['server']) return errors['server'];
    if (errors['required']) return `${this.label} is required.`;
    if (errors['email']) return 'Enter a valid email address.';
    if (errors['minlength']) {
      return `${this.label} must be at least ${errors['minlength'].requiredLength} characters.`;
    }
    if (errors['maxlength']) {
      return `${this.label} must be at most ${errors['maxlength'].requiredLength} characters.`;
    }
    if (errors['min']) return `${this.label} must be at least ${errors['min'].min}.`;
    if (errors['max']) return `${this.label} must be at most ${errors['max'].max}.`;
    if (errors['mismatch']) return 'Passwords do not match.';
    return `${this.label} is not valid.`;
  }
}
