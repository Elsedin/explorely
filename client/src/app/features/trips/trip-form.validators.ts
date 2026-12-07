import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Group-level validator: reads sibling controls, returns error on the FormGroup.
export const endAfterStartValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const start = control.get('startDate')?.value as string | null;
  const end = control.get('endDate')?.value as string | null;

  if (!start || !end) {
    return null;
  }

  // yyyy-mm-dd strings compare correctly lexicographically.
  return end >= start ? null : { endBeforeStart: true };
};
