
export const CLOSED_STATUSES = [5, 6, 7];

export const UNASSIGNED = 'Unassigned';

export function toMillis(value) {
  if (value == null || value === '') return null;
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(ms)) return null;

  if (ms <= 0) return null;
  return ms;
}

export function buildTimeAnalysis({ createdAt, resolvedDate, status, turnover, now = Date.now() }) {
  const start = toMillis(createdAt);
  if (start == null) return null;

  const resolved = toMillis(resolvedDate);
  const closed = CLOSED_STATUSES.includes(status);

  const isResolved = closed && resolved != null && resolved >= start;
  const endsAt = isResolved ? resolved : Math.max(now, start);

  const rows = (turnover || [])
    .map((r) => ({ who: String(r?.assigned_to || '').trim() || 'Unknown', at: toMillis(r?.assigned_at) }))
    .filter((r) => r.at != null)
    .sort((a, b) => a.at - b.at);

  const segments = [];

  if (rows.length === 0) {
    segments.push({ who: UNASSIGNED, from: start, to: endsAt, ongoing: !isResolved });
  } else {
    if (rows[0].at > start) {
      segments.push({ who: UNASSIGNED, from: start, to: rows[0].at, ongoing: false });
    }
    rows.forEach((row, i) => {
      const isLast = i === rows.length - 1;
      const to = isLast ? endsAt : rows[i + 1].at;
      segments.push({
        who: row.who,
        from: row.at,
        to,
        ongoing: isLast && !isResolved,
      });
    });
  }

  segments.forEach((s) => { s.ms = Math.max(0, s.to - s.from); });

  const byHolder = new Map();
  segments.forEach((s) => {
    const cur = byHolder.get(s.who) || { who: s.who, ms: 0, stints: 0, firstAt: s.from, ongoing: false };
    cur.ms += s.ms;
    cur.stints += 1;
    cur.firstAt = Math.min(cur.firstAt, s.from);
    cur.ongoing = cur.ongoing || s.ongoing;
    byHolder.set(s.who, cur);
  });

  const holders = [...byHolder.values()].sort(

    (a, b) => b.ms - a.ms || a.firstAt - b.firstAt,
  );

  return {
    holders,
    segments,
    totalMs: Math.max(0, endsAt - start),
    createdAt: start,
    endsAt,
    isResolved,
    handoffs: rows.length,
  };
}

export function shareOf(ms, totalMs) {
  if (!totalMs || totalMs <= 0) return 0;
  return Math.round((ms / totalMs) * 100);
}
