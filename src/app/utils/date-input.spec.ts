import { parseDateInput, toDateInputValue } from './date-input';

describe('date-input', () => {
  it('uses the local day just after midnight and just before the next one', () => {
    expect(toDateInputValue(new Date(2026, 2, 5, 0, 1))).toBe('2026-03-05');
    expect(toDateInputValue(new Date(2026, 2, 5, 23, 59))).toBe('2026-03-05');
  });

  it('keeps the right day at the end of a month', () => {
    expect(toDateInputValue(new Date(2028, 1, 29, 23, 59))).toBe('2028-02-29');
    expect(toDateInputValue(new Date(2028, 2, 1, 0, 1))).toBe('2028-03-01');
  });

  it('keeps the right day at the end of a year', () => {
    expect(toDateInputValue(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(toDateInputValue(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01');
  });

  it('reads a picker value as midnight local time', () => {
    expect(parseDateInput('2026-12-31')).toEqual(new Date(2026, 11, 31));
    expect(parseDateInput('2027-01-01')).toEqual(new Date(2027, 0, 1));
  });

  it('returns null for a cleared picker', () => {
    expect(parseDateInput('')).toBeNull();
  });
});
