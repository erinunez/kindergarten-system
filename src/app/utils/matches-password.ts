import { AbstractControl, ValidationErrors } from '@angular/forms';

/** For a confirmation field: it must equal the form's `password` field. */
export function matchesPassword(control: AbstractControl): ValidationErrors | null {
  const password = control.parent?.get('password')?.value;
  return control.value === password ? null : { mismatch: true };
}
