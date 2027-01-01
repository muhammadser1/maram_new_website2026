/**
 * Date utility functions
 * These functions format dates in local timezone to avoid UTC conversion issues
 */

/**
 * Format a Date object as YYYY-MM-DD in local timezone
 * This avoids timezone conversion issues when using toISOString()
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get today's date formatted as YYYY-MM-DD in local timezone
 */
export function getTodayLocalDate(): string {
  return formatLocalDate(new Date());
}

/** Calendar date in Asia/Jerusalem as YYYY-MM-DD. */
export function getTodayInJerusalem(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDaysToDateString(ymd: string, days: number): string {
  const [year, month, day] = ymd.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Earliest lesson date a parent may request: tomorrow in Jerusalem. */
export function getEarliestParentLessonDate(): string {
  return addDaysToDateString(getTodayInJerusalem(), 1);
}

/**
 * Get the first day of a month formatted as YYYY-MM-DD
 */
export function getFirstDayOfMonth(year: number, month: number): string {
  return formatLocalDate(new Date(year, month - 1, 1));
}

/**
 * Get the last day of a month formatted as YYYY-MM-DD
 */
export function getLastDayOfMonth(year: number, month: number): string {
  return formatLocalDate(new Date(year, month, 0));
}

/**
 * Years for dashboard dropdowns: from startYear through the current year.
 */
export function getSelectableYears(startYear: number): number[] {
  const endYear = new Date().getFullYear();
  const years: number[] = [];
  for (let year = startYear; year <= Math.max(startYear, endYear); year += 1) {
    years.push(year);
  }
  return years;
}

