/**
 * Date helpers.
 *
 * Application dates are stored as midnight UTC ("2026-11-20T00:00:00.000Z"),
 * so we always format them in UTC – otherwise users west of UTC would see
 * the previous day.
 */

/** "2026-11-20T00:00:00.000Z" → "20 Nov 2026" (in the user's locale) */
export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** "2026-11-20T00:00:00.000Z" → "2026-11-20" (value for <input type="date">) */
export function toDateInputValue(isoString) {
  return isoString ? isoString.slice(0, 10) : '';
}

/** Today's local date as "YYYY-MM-DD". */
export function todayInputValue() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

/** "2026-11" → "Nov 2026" */
export function formatMonth(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
