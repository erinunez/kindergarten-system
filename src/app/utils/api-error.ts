import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';

/** Turns an API failure into text that is safe and useful to show. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }
  switch (error.status) {
    case 0:
      return 'Cannot reach the server. Please check your connection and try again.';
    case 401:
    case 422:
      return error.error?.message ?? fallback;
    case 403:
      return 'You do not have permission to do that.';
    case 404:
      return 'This record no longer exists. Please refresh the page.';
    case 429:
      return 'Too many attempts. Please wait a minute and try again.';
    default:
      return fallback;
  }
}

/**
 * Shows the API's validation messages (422) on the matching form fields.
 * Returns true if at least one field was marked.
 */
export function applyFieldErrors(form: FormGroup, error: unknown): boolean {
  if (!(error instanceof HttpErrorResponse) || error.status !== 422) {
    return false;
  }
  const errors: Record<string, string[]> = error.error?.errors ?? {};
  let applied = false;
  for (const [field, messages] of Object.entries(errors)) {
    const control = form.get(field);
    if (control) {
      control.setErrors({ server: messages[0] });
      control.markAsTouched();
      applied = true;
    }
  }
  return applied;
}
