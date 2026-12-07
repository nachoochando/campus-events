import { AbstractControl, ValidationErrors } from '@angular/forms';

// Task 2: the date must be later than "now".
// An empty value is not my problem here, Validators.required already checks that.
export function futureDate(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) {
    return null;
  }
  // "2026-12-10T18:00" without a time zone -> the browser reads it as local time
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.getTime() > Date.now() ? null : { past: true };
}
