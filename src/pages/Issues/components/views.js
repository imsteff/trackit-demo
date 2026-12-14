
export const TICKET_VIEWS = [
  { key: 'mine',        label: 'My Tickets',  icon: 'ti-user',           params: { mine: 1 },        countKey: 'mine' },
  { key: 'unassigned',  label: 'Unassigned',  icon: 'ti-user-off',       params: { unassigned: 1 },  countKey: 'unassigned' },
  { key: 'p1',          label: 'P1',          icon: 'ti-alert-triangle', params: { priority: 'P1' }, countKey: 'p1' },
  { key: 'in_progress', label: 'In Progress', icon: 'ti-loader',         params: { status: 3 },      countKey: 'in_progress' },
  { key: 'all',         label: 'All Tickets', icon: 'ti-list',           params: {},                 countKey: 'open' },
];

export const DEFAULT_VIEW = 'mine';

export function visibleViews(isIT) {
  return isIT ? TICKET_VIEWS.filter((v) => v.key !== 'p1') : TICKET_VIEWS;
}

export function getView(key) {
  return TICKET_VIEWS.find((v) => v.key === key) || TICKET_VIEWS[0];
}

const norm = (v) =>
  (v == null ? '' : String(v))
    .toLowerCase()
    .replace(/[^a-z0-9\s@.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function identitiesOf(user) {
  if (!user) return [];
  const raw = [user.fullname, user.name, user.uname, user.email, user.emp_id];
  const set = new Set();
  raw.filter(Boolean).forEach((v) => {
    const n = norm(v);
    if (n) set.add(n);
    if (typeof v === 'string' && v.includes('@')) {
      const local = norm(v.split('@')[0].replace(/[._-]/g, ' '));
      if (local) set.add(local);
    }
  });
  return [...set];
}

const bookend = (n) => {
  const p = n.split(' ').filter(Boolean);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1]}` : n;
};

export function isMine(ticket, user) {
  const a = norm(ticket?.assigned_to);
  if (!a) return false;
  const ids = identitiesOf(user);
  if (ids.includes(a)) return true;

  const ab = bookend(a);
  return ids.some((id) => id === a || bookend(id) === ab);
}

export function isUnassigned(ticket) {
  const a = norm(ticket?.assigned_to);
  return !a || a === 'unassigned' || a === 'null';
}
