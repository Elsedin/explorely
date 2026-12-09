import { FormControl, FormGroup } from '@angular/forms';
import { endAfterStartValidator } from './trip-form.validators';

describe('endAfterStartValidator', () => {
  function buildGroup(startDate: string, endDate: string) {
    return new FormGroup(
      {
        startDate: new FormControl(startDate),
        endDate: new FormControl(endDate),
      },
      { validators: endAfterStartValidator },
    );
  }

  it('allows equal or later end dates', () => {
    expect(buildGroup('2026-06-01', '2026-06-01').valid).toBe(true);
    expect(buildGroup('2026-06-01', '2026-06-05').valid).toBe(true);
  });

  it('rejects an end date before the start date', () => {
    const group = buildGroup('2026-06-10', '2026-06-01');
    expect(group.valid).toBe(false);
    expect(group.errors).toEqual({ endBeforeStart: true });
  });

  it('skips validation while either date is empty', () => {
    expect(buildGroup('', '2026-06-01').errors).toBeNull();
    expect(buildGroup('2026-06-01', '').errors).toBeNull();
  });
});
