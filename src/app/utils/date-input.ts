/** Formats a date for an `<input type="date">`, as YYYY-MM-DD in local time. */
export function toDateInputValue(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Reads the value of an `<input type="date">` as midnight local time.
 * Returns null when the input was cleared.
 */
export function parseDateInput(value: string): Date | null {
  // Without a time, 'YYYY-MM-DD' would be read as UTC.
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
