export const TARGET_DAYS = { P1: 1, P2: 3, P3: 5 };

const SCHEDULES = {
  0: { days: [0, 1, 2, 3, 4, 5, 6], open: 480, close: 1380 },
  1: { days: [1, 2, 3, 4, 5], open: 480, close: 1020 },
  2: { days: [0, 1, 2, 3, 4, 5, 6], open: 480, close: 1380 },
};
const DUE_SOON_RATIO = 0.25;

const toDate = (v) => (v instanceof Date ? v : new Date(String(v).replace(' ', 'T')));

export const normalizePriority = (raw) => {
  const m = String(raw || '').toUpperCase().match(/P[1-3]/);
  return m ? m[0] : 'P3';
};

const dailySeconds = (s) => (s.close - s.open) * 60;

const windowForDay = (d, s) => {
  if (!s.days.includes(d.getDay())) return null;
  const open = new Date(d); open.setHours(0, s.open, 0, 0);
  const close = new Date(d); close.setHours(0, s.close, 0, 0);
  return [open, close];
};

export const workingSecondsBetween = (start, end, s) => {
  start = toDate(start); end = toDate(end);
  if (!(end > start)) return 0;
  let total = 0;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (cursor <= end) {
    const w = windowForDay(cursor, s);
    if (w) {
      const a = Math.max(start.getTime(), w[0].getTime());
      const b = Math.min(end.getTime(), w[1].getTime());
      if (b > a) total += (b - a) / 1000;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return Math.round(total);
};

const addWorkingSeconds = (start, seconds, s) => {
  let remaining = seconds;
  let cursor = new Date(toDate(start));
  let guard = 0;
  while (remaining > 0 && guard < 3650) {
    const w = windowForDay(cursor, s);
    if (w) {
      const winStart = Math.max(cursor.getTime(), w[0].getTime());
      const avail = (w[1].getTime() - winStart) / 1000;
      if (avail >= remaining) return new Date(winStart + remaining * 1000);
      if (avail > 0) remaining -= avail;
    }
    cursor = new Date(cursor);
    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(0, s.open, 0, 0);
    guard++;
  }
  return cursor;
};

export function computeSla(ticket, targets) {
  const status = ticket.ticket_status;
  const created = ticket.created_at;
  if (!created || status === 5 || status === 7) return null;

  const s = SCHEDULES[ticket.dept_status] || SCHEDULES[1];
  const priority = normalizePriority(ticket.helpdesk?.priority);
  const targetDays = (targets && targets[priority]) || TARGET_DAYS[priority];
  const targetSeconds = targetDays * dailySeconds(s);
  const dueAt = addWorkingSeconds(created, targetSeconds, s);

  if (status === 6) {
    const used = workingSecondsBetween(created, ticket.resolved_date || ticket.modified_at, s);
    const remaining = targetSeconds - used;
    return {
      state: remaining >= 0 ? 'met' : 'breached',
      priority, targetDays, targetSeconds, usedSeconds: used, remainingSeconds: remaining,
      dueAt, paused: false, resolved: true,
    };
  }

  const paused = status === 4;
  const used = workingSecondsBetween(created, paused ? (ticket.modified_at || created) : new Date(), s);
  const remaining = targetSeconds - used;
  let state;
  if (paused) state = 'paused';
  else if (remaining < 0) state = 'overdue';
  else if (remaining <= targetSeconds * DUE_SOON_RATIO) state = 'due_soon';
  else state = 'ok';

  return {
    state, priority, targetDays, targetSeconds, usedSeconds: used, remainingSeconds: remaining,
    dueAt, paused, resolved: false,
  };
}
