const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const EMPTY = '—';

export function formatDuration(ms) {
  if (ms == null || Number.isNaN(ms)) return EMPTY;

  let remaining = Math.max(0, Math.floor(ms));
  const days = Math.floor(remaining / DAY);   remaining -= days * DAY;
  const hours = Math.floor(remaining / HOUR); remaining -= hours * HOUR;
  const minutes = Math.floor(remaining / MINUTE);

  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes || (!days && !hours)) parts.push(`${minutes}m`);
  return parts.join(' ');
}

export function resolutionTime(start, end) {
  if (start == null || end == null) return EMPTY;
  const a = new Date(typeof start === 'object' && start.valueOf ? start.valueOf() : start).getTime();
  const b = new Date(typeof end === 'object' && end.valueOf ? end.valueOf() : end).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return EMPTY;
  return formatDuration(b - a);
}

export default { formatDuration, resolutionTime, EMPTY };
