import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { applyFieldErrors, getErrorMessage } from './api-error';

describe('api-error', () => {
  const failure = (status: number, error: unknown = {}) => new HttpErrorResponse({ status, error });

  it('shows messages meant for users and hides server internals', () => {
    expect(getErrorMessage(failure(401, { message: 'Invalid email or password' }), 'x')).toBe('Invalid email or password');
    expect(getErrorMessage(failure(500, { message: 'Undefined variable $id' }), 'Could not delete.')).toBe('Could not delete.');
    expect(getErrorMessage(failure(429), 'x')).toContain('Too many attempts');
    expect(getErrorMessage(failure(0), 'x')).toContain('Cannot reach the server');
  });

  it('puts validation messages on matching fields', () => {
    const form = new FormGroup({ email: new FormControl('a@example.com') });
    const taken = failure(422, { errors: { email: ['Already taken.'] } });
    expect(applyFieldErrors(form, taken)).toBeTrue();
    expect(form.controls.email.errors).toEqual({ server: 'Already taken.' });
    expect(applyFieldErrors(form, failure(422, { errors: { other: ['x'] } }))).toBeFalse();
  });
});
