import {
  store, nextId, addHistory, addTurnover, findTicket, categoryName, fmt, nowStr,
  DEPTS, SLUG_TO_DEPT, STAFF, CATEGORIES, DEVICES, GALLERY, STATUS_LABEL,
} from '../mockData/seed';
import { computeSla, TARGET_DAYS } from '../mockData/sla';
import { getDemoUser } from '../mockData/demoAuth';

const ACTIVE = (dept) => (dept === 0 ? [1, 2, 3, 4, 8, 10] : [1, 2, 3, 4]);
const REPORT_STATUSES = [4, 5, 6, 10];
const SORT_COL = { ticket: 'ticket_no', assignee: 'assigned_to', date: 'created_at' };
const RESOLUTION_LABEL = { 0: 'SDA', 1: 'On-site' };
const UPLOADS = {};
let gidSeq = 20000;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.response = { status, data: { success: false, message } };
  }
}
const fail = (status, message) => { throw new HttpError(status, message); };

const actorOf = (u) => u.fullname || u.name;
const isMine = (t, u) => !!t.assigned_to && [u.name, u.fullname, u.uname].includes(t.assigned_to);
const truthy = (v) => v === true || v === 1 || v === '1' || v === 'true';
const has = (v) => v !== undefined && v !== null && v !== '';
const like = (val, q) => String(val || '').toLowerCase().includes(String(q).toLowerCase());
const cleanPriority = (p) => String(p || '').replace(/[[\]]/g, '').trim();
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const plain = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const today = () => nowStr().slice(0, 10);
const ymd = (d) => fmt(d).slice(0, 10);
const toDate = (s) => new Date(String(s).replace(' ', 'T'));

const strip = (t) => {
  const out = {};
  for (const [k, v] of Object.entries(t)) if (!k.startsWith('_')) out[k] = v;
  return out;
};
const listRow = (t) => {
  const { chats, meta, ...rest } = strip(t);
  return rest;
};
const targetsFor = (dept) => store.slaTargets[dept] || TARGET_DAYS;
const withSla = (row, t) => {
  if (t.dept_status !== 0) row.sla = computeSla(t, targetsFor(t.dept_status));
  return row;
};
const paginate = (rows, page = 1, limit = 25) => {
  const p = parseInt(page) || 1;
  const l = parseInt(limit) || 25;
  return { rows: rows.slice((p - 1) * l, p * l), page: p, limit: l };
};
const sortBy = (rows, col, dir) => {
  const mul = dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => String(a[col] || '').localeCompare(String(b[col] || '')) * mul);
};
const byNewest = (rows) => [...rows].sort((a, b) => (b.ticket_order - a.ticket_order) || String(b.created_at).localeCompare(String(a.created_at)));

const requireTicket = (id) => findTicket(id) || fail(404, `Ticket ${id} not found.`);
const touch = (t, u) => { t.modified_at = nowStr(); t.modified_by = actorOf(u); };

const notify = ({ dept, recipient = null, type, ticketId, title, body = null, actor }) => {
  if (recipient && actor && recipient === actor) return;
  store.notifications.push({
    id: nextId('notification'), dept_status: dept, recipient, type, ticket_id: ticketId,
    title, body, is_read: 0, created_by: actor, created_at: nowStr(),
  });
};
const notifyAssignee = (t, u, type, title, body) => {
  if (t.assigned_to) notify({ dept: t.dept_status, recipient: t.assigned_to, type, ticketId: t.ticket_no, title, body, actor: actorOf(u) });
};

const CLEAR_RESOLUTION = { root_cause: '', remarks: '', remarks_by: '', remarks_at: null, resolution_type: 0, resolved_by: '', resolved_date: null };

function listTickets(q, u) {
  const dept = u.dept_status;
  let rows = store.tickets.filter((t) => t.dept_status === dept);
  let statuses = ACTIVE(dept);
  if (has(q.status)) statuses = [parseInt(q.status)];
  if (has(q.group)) {
    const g = store.groups.find((x) => x.id === parseInt(q.group));
    const ok = g && g.dept_status === dept && (g.owner_key === u.emp_id || g.shared);
    if (!ok) return { tickets: [], total: 0, page: 1, limit: parseInt(q.limit) || 25 };
    const nos = new Set(store.groupItems.filter((i) => i.group_id === g.id).map((i) => i.ticket_no));
    rows = rows.filter((t) => nos.has(t.ticket_no));
    if (!has(q.status)) statuses = null;
  }
  if (statuses) rows = rows.filter((t) => statuses.includes(t.ticket_status));
  if (has(q.search)) rows = rows.filter((t) => like(t.ticket_no, q.search) || like(t.outlet_name, q.search) || like(t.assigned_to, q.search));
  if (truthy(q.mine)) rows = rows.filter((t) => isMine(t, u));
  if (truthy(q.unassigned)) rows = rows.filter((t) => !t.assigned_to);
  if (has(q.type)) rows = rows.filter((t) => t.resolution_type === parseInt(q.type));
  if (has(q.priority)) rows = rows.filter((t) => t.helpdesk && like(t.helpdesk.priority, cleanPriority(q.priority)));
  const col = SORT_COL[q.sortBy];
  rows = col ? sortBy(rows, col, q.sortDir) : byNewest(rows);
  const pg = paginate(rows, q.page, q.limit);
  return { tickets: pg.rows.map((t) => withSla(listRow(t), t)), total: rows.length, page: pg.page, limit: pg.limit };
}

function counts(u) {
  const dept = u.dept_status;
  const base = store.tickets.filter((t) => t.dept_status === dept);
  const active = base.filter((t) => ACTIVE(dept).includes(t.ticket_status));
  const day = today();
  return {
    open: active.length,
    in_progress: base.filter((t) => t.ticket_status === 3).length,
    cancelled: base.filter((t) => t.ticket_status === 5).length,
    resolved: base.filter((t) => t.ticket_status === 6).length,
    today: base.filter((t) => String(t.created_at).slice(0, 10) >= day).length,
    unassigned: active.filter((t) => !t.assigned_to).length,
    mine: active.filter((t) => isMine(t, u)).length,
    p1: active.filter((t) => t.helpdesk && /P1/i.test(t.helpdesk.priority)).length,
  };
}

function merged(q, u) {
  let rows = store.tickets.filter((t) => t.dept_status === u.dept_status && t.ticket_status === 7);
  if (has(q.search)) rows = rows.filter((t) => like(t.ticket_no, q.search) || like(t.outlet_name, q.search));
  const col = SORT_COL[q.sortBy];
  rows = col ? sortBy(rows, col, q.sortDir) : sortBy(rows, 'created_at', 'desc');
  const pg = paginate(rows, q.page, q.limit || 10);
  return { tickets: pg.rows.map(listRow), total: rows.length, page: pg.page, limit: pg.limit };
}

function globalSearch(q, u) {
  const term = String(q.q || q.search || '').trim();
  if (!term) return { results: [] };
  const rows = byNewest(store.tickets.filter((t) => t.dept_status === u.dept_status && (
    like(t.ticket_no, term) || like(t.outlet_name, term) || like(t.outlet_code, term) || like(t.subject, term) || like(t.helpdesk?.subject, term)
  ))).slice(0, 12);
  return {
    results: rows.map((t) => ({
      ticket_no: t.ticket_no, outlet_code: t.outlet_code, outlet_name: t.outlet_name, ticket_status: t.ticket_status,
      created_at: t.created_at, subject: t.helpdesk?.subject || t.subject || plain(t.details), priority: t.helpdesk?.priority || '',
    })),
  };
}

function ticketDetail(id, u) {
  const t = requireTicket(id);
  if (t.dept_status !== u.dept_status) fail(403, 'This ticket has been moved to another department.');
  const out = withSla(strip(t), t);
  out.category = t.cat_id ? { cat_name: categoryName(t.cat_id) } : null;
  if (t.merged_to) {
    const parent = findTicket(t.merged_to);
    out.merged_to_subject = parent ? (parent.helpdesk?.subject || parent.subject) : null;
  }
  if (t.dept_status === 0) {
    out.replacements = store.replacements
      .filter((r) => r.ticket_no === t.ticket_no)
      .map((r) => ({ id: r.id, name: DEVICES.find((d) => d.id === r.devId)?.name || '', qty: r.qty }));
  }
  return out;
}

function editTicket(id, body, u) {
  const t = requireTicket(id);
  const hd = t.helpdesk;
  const hasForm = !!(hd && (hd.subject || hd.description || hd.expected_behavior || hd.steps_to_replicate));
  const changes = [];
  if (t.dept_status === 0 || !hasForm) {
    if (typeof body.description !== 'string') fail(400, 'No editable fields provided.');
    if (body.description !== (t.edited_description || '')) changes.push('description');
    t.edited_description = body.description;
  } else {
    const keys = ['subject', 'description', 'expected_behavior', 'steps_to_replicate'].filter((k) => typeof body[k] === 'string');
    if (!keys.length) fail(400, 'No editable fields provided.');
    keys.forEach((k) => {
      const v = k === 'subject' ? body[k].trim() : body[k];
      if (v !== (hd[k] || '')) changes.push(k);
      hd[k] = v;
    });
    if (keys.includes('subject')) t.subject = hd.subject;
  }
  touch(t, u);
  addHistory(t.ticket_no, u.dept_status, `Ticket details updated by ${actorOf(u)}`, u.name);
  if (changes.length) notifyAssignee(t, u, 'status', `Ticket edited: ${t.ticket_no}`, `Details updated by ${actorOf(u)}`);
  return { ticketId: t.ticket_no, updated: changes };
}

function setStatus(id, { status, remarks }, u) {
  const t = requireTicket(id);
  const next = parseInt(status);
  const before = t.ticket_status;
  if (before === 6 && next !== 6) Object.assign(t, CLEAR_RESOLUTION);
  t.ticket_status = next;
  const reason = String(remarks || '').trim();
  if (reason) { t.remarks = reason; t.remarks_by = actorOf(u); t.remarks_at = nowStr(); }
  touch(t, u);
  const label = STATUS_LABEL[next] || 'updated';
  if (before !== next) addHistory(t.ticket_no, u.dept_status, `ticket status has been updated to ${label}`, u.name);
  notifyAssignee(t, u, 'status', `Status changed on ${t.ticket_no}`, `Now ${label}`);
  return { ticketId: t.ticket_no, status: next };
}

function resolve(id, p, u) {
  const rootCause = String(p.rootCause || '').trim();
  const resolution = String(p.resolution || '').trim();
  if (!rootCause) fail(400, 'Root cause is required.');
  if (!resolution) fail(400, 'Resolution is required.');
  const t = requireTicket(id);
  const isIT = t.dept_status === 0;
  const resolver = String(p.completedBy || t.assigned_to || actorOf(u)).trim();
  const resolvedAt = p.resolvedAt ? fmt(new Date(p.resolvedAt)) : nowStr();
  Object.assign(t, {
    ticket_status: 6, root_cause: rootCause, remarks: resolution, resolution, resolved_by: resolver,
    assigned_to: resolver, resolved_date: resolvedAt,
  });
  touch(t, u);
  if (isIT) {
    const replaced = parseInt(p.replacement) === 1 ? 1 : 0;
    t.resolution_type = parseInt(p.resolutionType) === 1 ? 1 : 0;
    t.device_replacement = replaced;
    t.device_qty = replaced;
    if (replaced && Array.isArray(p.devices)) {
      p.devices.filter((d) => parseInt(d.devId) > 0).forEach((d) => {
        store.replacements.push({ id: nextId('replacement'), ticket_no: t.ticket_no, devId: parseInt(d.devId), qty: Math.max(1, parseInt(d.qty) || 1) });
      });
    }
  }
  addHistory(t.ticket_no, u.dept_status, `${t.ticket_no} has been resolved by ${resolver}`, u.name);
  notify({ dept: t.dept_status, type: 'status', ticketId: t.ticket_no, title: `Ticket resolved: ${t.ticket_no}`, body: `Resolved by ${resolver}`, actor: actorOf(u) });
  return { ticketId: t.ticket_no, status: 6, resolvedBy: resolver };
}

function assign(id, { assignee }, u) {
  const t = requireTicket(id);
  const reopen = t.ticket_status === 6 ? CLEAR_RESOLUTION : {};
  const target = SLUG_TO_DEPT[assignee];
  if (target !== undefined) {
    const label = DEPTS[target].name;
    Object.assign(t, reopen, { dept_status: target, ticket_status: target === 0 ? 8 : 1, assigned_to: '' });
    t.modified_at = nowStr();
    addHistory(t.ticket_no, u.dept_status, `Assigned ticket to ${label}`, u.name);
    addTurnover(t.ticket_no, u.dept_status, u.name, label);
    notify({ dept: target, type: 'transfer', ticketId: t.ticket_no, title: `Ticket transferred in: ${t.ticket_no}`, body: `Moved to ${label} queue`, actor: actorOf(u) });
    return { ticketId: t.ticket_no, transferred: true, notified: true, dept_status: target, ticket_status: t.ticket_status, assigned_to: '' };
  }
  Object.assign(t, reopen, { assigned_to: assignee || '', ticket_status: 3 });
  t.modified_at = nowStr();
  if (assignee) {
    addHistory(t.ticket_no, u.dept_status, `Assigned ticket to ${assignee}`, u.name);
    addTurnover(t.ticket_no, u.dept_status, u.name, assignee);
    notify({ dept: u.dept_status, recipient: assignee, type: 'assigned', ticketId: t.ticket_no, title: `Assigned to you: ${t.ticket_no}`, actor: actorOf(u) });
  }
  return { ticketId: t.ticket_no, assignee, notified: !!assignee };
}

function setPriority(id, { priority }, u) {
  const t = requireTicket(id);
  if (!t.helpdesk) {
    t.helpdesk = { subject: '', priority, application: '', description: '', expected_behavior: '', steps_to_replicate: '', incident_date: nowStr(), created_by: actorOf(u) };
  } else {
    t.helpdesk.priority = priority;
  }
  notifyAssignee(t, u, 'priority', `Priority changed on ${t.ticket_no}`, `Now ${cleanPriority(priority)}`);
  return { ticketId: t.ticket_no, priority };
}

function setType(id, { type }, u) {
  if (u.dept_status !== 0) fail(403, 'Only IT Support can change the ticket type.');
  const t = requireTicket(id);
  const value = parseInt(type) === 1 ? 1 : 0;
  const before = t.resolution_type;
  t.resolution_type = value;
  touch(t, u);
  if (before !== value) addHistory(t.ticket_no, u.dept_status, `Changed ticket type to ${RESOLUTION_LABEL[value]}`, u.name);
  return { ticketId: t.ticket_no, resolution_type: value };
}

function setCategory(id, { catId }, u) {
  const cid = Number(catId);
  if (!Number.isInteger(cid) || cid < 0) fail(400, 'A category is required.');
  const t = requireTicket(id);
  t.cat_id = cid || null;
  touch(t, u);
  addHistory(t.ticket_no, u.dept_status, `Ticket category changed to ${categoryName(cid) || (cid || 'Uncategorized')}`, u.name);
  return { ticketId: t.ticket_no, cat_id: cid };
}

function mergeTicket(id, { parentId }, u) {
  const t = requireTicket(id);
  const parent = findTicket(String(parentId || '').trim());
  if (!parent) fail(404, `Ticket ${parentId} not found.`);
  if (parent.ticket_no === t.ticket_no) fail(400, 'A ticket cannot be merged into itself.');
  t.old_status = t.ticket_status;
  t.merged_to = parent.ticket_no;
  t.ticket_status = 7;
  t.modified_at = nowStr();
  addHistory(t.ticket_no, u.dept_status, `${t.ticket_no} has been merged to ${parent.ticket_no}`, u.name);
  return { ticketId: t.ticket_no, merged_to: parent.ticket_no };
}

function unmergeTicket(id, u) {
  const t = requireTicket(id);
  if (t.ticket_status !== 7) fail(400, `Ticket ${id} is not a merged ticket.`);
  const parentId = t.merged_to;
  t.merged_to = null;
  t.ticket_status = 1;
  touch(t, u);
  addHistory(t.ticket_no, u.dept_status, `${t.ticket_no} has been unmerged from ${parentId}`, u.name);
  return { ticketId: t.ticket_no, unmerged_from: parentId };
}

const toLinks = (v) => String(v || '').split(',').map((s) => s.trim()).filter((s) => /[A-Za-z0-9]/.test(s));

function addJira(id, { jiraUrl }, u) {
  const incoming = toLinks(jiraUrl);
  if (!incoming.length) fail(400, 'No valid Jira link provided.');
  const t = requireTicket(id);
  t.jira_ticket = [...new Set([...toLinks(t.jira_ticket), ...incoming])].join(',');
  t.jira_by = u.name;
  t.jira_at = nowStr();
  t.modified_at = nowStr();
  addHistory(t.ticket_no, u.dept_status, `jira link updated (${incoming.join(', ')})`, u.name);
  return { ticketId: t.ticket_no };
}

function removeJira(id, link, u) {
  const t = requireTicket(id);
  t.jira_ticket = toLinks(t.jira_ticket).filter((l) => l !== String(link || '').trim()).join(',');
  t.jira_by = u.name;
  t.jira_at = nowStr();
  t.modified_at = nowStr();
  return { ticketId: t.ticket_no };
}

const JIRA_STATES = [
  { name: 'To Do', category: 'new' },
  { name: 'In Progress', category: 'indeterminate' },
  { name: 'In Review', category: 'indeterminate' },
  { name: 'Done', category: 'done' },
];
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function jiraStatus(id) {
  const t = requireTicket(id);
  const team = STAFF[t.dept_status] || STAFF[1];
  const issues = toLinks(t.jira_ticket).map((link) => {
    const m = link.match(/([A-Z][A-Z0-9]+-\d+)/i);
    if (!m) return null;
    const key = m[1].toUpperCase();
    const h = hash(key);
    return {
      key,
      url: link.startsWith('http') ? link : `https://example.atlassian.net/browse/${key}`,
      summary: t.helpdesk?.subject || t.subject || 'Linked issue',
      status: JIRA_STATES[h % JIRA_STATES.length],
      priority: { name: ['Highest', 'High', 'Medium', 'Low'][h % 4] },
      assignee: { name: team[h % team.length] },
      link,
    };
  }).filter(Boolean);
  return { enabled: true, issues, errors: [] };
}

function addNote(id, body, u) {
  const t = requireTicket(id);
  const text = String(body || '').trim();
  if (!text) fail(400, 'Note body is required.');
  const note = { note_id: nextId('note'), note_body: text, ticket_no: t.ticket_no, created_at: nowStr(), created_by: u.name };
  store.notes.push(note);
  addHistory(t.ticket_no, u.dept_status, `added (${text}) as note`, u.name);
  return note;
}

function editNote(id, noteId, body, u) {
  const note = store.notes.find((n) => n.note_id === parseInt(noteId)) || fail(404, 'Note not found.');
  note.note_body = String(body || '');
  addHistory(id, u.dept_status, `note updated (${note.note_body})`, u.name);
  return { noteId: note.note_id };
}

function users(dept, u) {
  const d = SLUG_TO_DEPT[dept] ?? u.dept_status;
  return (STAFF[d] || []).map((name) => ({ value: name, label: name, dept_code: DEPTS[d].slug, img: '' }));
}

function replacements(q) {
  const list = (v) => (has(v) ? String(v).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const devIds = list(q.deviceId).map(Number);
  const outlets = list(q.outletCode);
  const all = store.replacements.map((r) => ({ r, t: findTicket(r.ticket_no) })).filter((x) => x.t);
  const items = all
    .filter(({ r, t }) => {
      if (devIds.length && !devIds.includes(r.devId)) return false;
      if (outlets.length && !outlets.includes(t.outlet_code)) return false;
      const day = String(t.resolved_date || '').slice(0, 10);
      if (q.startDate && (!day || day < q.startDate)) return false;
      if (q.endDate && (!day || day > q.endDate)) return false;
      return true;
    })
    .map(({ r, t }) => ({
      id: r.id, ticket: t.ticket_no, outletName: t.outlet_name, outletCode: t.outlet_code, deviceId: r.devId,
      device: DEVICES.find((d) => d.id === r.devId)?.name || '-', qty: r.qty, resolvedBy: t.resolved_by, resolvedDate: t.resolved_date,
    }))
    .sort((a, b) => String(b.resolvedDate || '').localeCompare(String(a.resolvedDate || '')));
  const byDevice = new Map();
  items.forEach((it) => byDevice.set(it.device, (byDevice.get(it.device) || 0) + it.qty));
  const outletMap = new Map();
  all.forEach(({ t }) => { if (t.outlet_code && !outletMap.has(t.outlet_code)) outletMap.set(t.outlet_code, t.outlet_name || t.outlet_code); });
  return {
    items,
    chart: [...byDevice.entries()].map(([device, qty]) => ({ device, qty })).sort((a, b) => b.qty - a.qty),
    outlets: [...outletMap.entries()].map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name)),
    total: items.reduce((s, it) => s + it.qty, 0),
  };
}

function updateReplacement(id, { deviceId }) {
  const devId = Number(deviceId);
  if (!Number.isInteger(devId) || devId <= 0) fail(400, 'A valid device is required.');
  const device = DEVICES.find((d) => d.id === devId) || fail(404, 'Device not found.');
  const row = store.replacements.find((r) => r.id === parseInt(id)) || fail(404, 'Replacement record not found.');
  row.devId = devId;
  return { id: row.id, deviceId: devId, device: device.name };
}

const cmsCategory = (c) => ({ id: c.cat_id, name: c.cat_name, active: !!c.active });
const byName = (a, b) => a.name.localeCompare(b.name);

function saveCategory(id, { name, active }) {
  const clean = String(name || '').trim();
  if (!clean) fail(400, 'Category name is required.');
  if (CATEGORIES.some((c) => c.cat_name.toLowerCase() === clean.toLowerCase() && c.cat_id !== id)) fail(409, 'A category with that name already exists.');
  if (id == null) {
    const row = { cat_id: Math.max(0, ...CATEGORIES.map((c) => c.cat_id)) + 1, cat_name: clean, active: !!active };
    CATEGORIES.push(row);
    return cmsCategory(row);
  }
  const row = CATEGORIES.find((c) => c.cat_id === id) || fail(404, 'Category not found.');
  Object.assign(row, { cat_name: clean, active: !!active });
  return cmsCategory(row);
}

function saveDevice(id, { name, active }) {
  const clean = String(name || '').trim();
  if (!clean) fail(400, 'Device name is required.');
  if (DEVICES.some((d) => d.name.toLowerCase() === clean.toLowerCase() && d.id !== id)) fail(409, 'A device with that name already exists.');
  if (id == null) {
    const row = { id: Math.max(0, ...DEVICES.map((d) => d.id)) + 1, name: clean, active: !!active };
    DEVICES.push(row);
    return { ...row };
  }
  const row = DEVICES.find((d) => d.id === id) || fail(404, 'Device not found.');
  Object.assign(row, { name: clean, active: !!active });
  return { ...row };
}

const DATE_COL = { 1: 'created_at', 2: 'modified_at', 3: 'resolved_date' };
const inDays = (v, start, end) => {
  const d = String(v || '').slice(0, 10);
  if (!d) return !start && !end;
  return (!start || d >= start) && (!end || d <= end);
};

function dimFilter(q, u) {
  return store.tickets.filter((t) => {
    if (t.dept_status !== u.dept_status) return false;
    if (has(q.technician) && t.resolved_by !== q.technician) return false;
    if (has(q.outlet_code) && t.outlet_code !== q.outlet_code) return false;
    if (has(q.ticket_category) && String(t.cat_id) !== String(q.ticket_category)) return false;
    if (has(q.ticket_resolution) && String(t.resolution_type) !== String(q.ticket_resolution)) return false;
    if (has(q.search) && !(like(t.ticket_no, q.search) || like(t.outlet_name, q.search))) return false;
    return true;
  });
}

function reportFilter(q, u) {
  const list = String(q.ticket_status ?? '').split(',').map((s) => parseInt(s, 10)).filter(Number.isInteger);
  const statuses = list.length ? list : REPORT_STATUSES;
  const col = DATE_COL[q.date_type];
  return dimFilter(q, u)
    .filter((t) => statuses.includes(t.ticket_status))
    .filter((t) => !col || inDays(t[col], q.startdate, q.enddate))
    .sort((a, b) => String(b.resolved_date || '').localeCompare(String(a.resolved_date || '')));
}

function reports(q, u) {
  const rows = reportFilter(q, u);
  const pg = paginate(rows, q.page, q.limit);
  return { tickets: pg.rows.map(listRow), total: rows.length, page: pg.page, limit: pg.limit };
}

function exportReports(q, u) {
  const rows = reportFilter(q, u).map((t) => ({
    ticket_no: t.ticket_no, outlet_name: t.outlet_name, subject: t.subject, details: String(t.details || '').slice(0, 1500),
    ticket_status: t.ticket_status, created_at: t.created_at, modified_at: t.modified_at, modified_by: t.modified_by,
    resolved_by: t.resolved_by, resolved_date: t.resolved_date, root_cause: t.root_cause, resolution: t.resolution,
    remarks: t.remarks, helpdesk: t.helpdesk ? { subject: t.helpdesk.subject, priority: t.helpdesk.priority } : null,
  }));
  return { rows, total: rows.length, cap: 50000, truncated: false };
}

const isoWeek = (d) => {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - day);
  const start = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((x - start) / 86400000 + 1) / 7);
  return `${x.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
};
const PERIOD = {
  day: (s) => s.slice(0, 10),
  week: (s) => isoWeek(toDate(s)),
  month: (s) => s.slice(0, 7),
  year: (s) => s.slice(0, 4),
};

function summary(q, u) {
  const isIT = u.dept_status === 0;
  const rows = reportFilter(q, u);
  const dims = dimFilter(q, u);
  const countMap = (list, keyFn) => {
    const m = new Map();
    list.forEach((t) => { const k = keyFn(t); m.set(k, (m.get(k) || 0) + 1); });
    return m;
  };

  const byStatus = [...countMap(rows, (t) => t.ticket_status).entries()].map(([status, count]) => ({ status, count }));
  const byCategory = [...countMap(rows, (t) => (isIT ? categoryName(t.cat_id) || 'Uncategorized' : t.helpdesk?.application || 'Unspecified')).entries()]
    .map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  let byResolution = [];
  if (isIT) {
    const m = new Map();
    rows.filter((t) => t.ticket_status === 6).forEach((t) => {
      const name = categoryName(t.cat_id) || 'Uncategorized';
      const r = m.get(name) || { name, sda: 0, onsite: 0 };
      if (t.resolution_type === 1) r.onsite++; else r.sda++;
      m.set(name, r);
    });
    byResolution = [...m.values()];
  }

  const col = DATE_COL[q.date_type];
  const resolvedDims = dims.filter((t) => t.ticket_status === 6 && (!col || inDays(t[col], q.startdate, q.enddate)));
  const secs = resolvedDims.map((t) => (toDate(t.resolved_date || t.modified_at) - toDate(t.created_at)) / 1000);
  const avgResolutionSeconds = secs.length ? Math.round(secs.reduce((a, b) => a + b, 0) / secs.length) : null;

  let sla = { met: null, breached: null, rate: null, sampleSize: 0 };
  if (!isIT) {
    const resolved = rows.filter((t) => t.ticket_status === 6);
    let met = 0;
    let breached = 0;
    resolved.forEach((t) => {
      const s = computeSla(t, targetsFor(u.dept_status));
      if (s?.state === 'met') met++; else if (s?.state === 'breached') breached++;
    });
    const total = met + breached;
    sla = { met, breached, rate: total ? Math.round((met / total) * 1000) / 10 : null, sampleSize: resolved.length };
  }

  const start = q.startdate || ymd(new Date(Date.now() - 30 * 86400000));
  const end = q.enddate || ymd(new Date());
  const bucket = PERIOD[q.bucket] ? q.bucket : 'day';
  const points = new Map();
  const bump = (s, key) => {
    const p = PERIOD[bucket](String(s));
    if (!points.has(p)) points.set(p, { period: p, reported: 0, resolved: 0 });
    points.get(p)[key]++;
  };
  dims.forEach((t) => {
    if (inDays(t.created_at, start, end)) bump(t.created_at, 'reported');
    if (t.ticket_status === 6 && t.resolved_date && inDays(t.resolved_date, start, end)) bump(t.resolved_date, 'resolved');
  });

  const by = Object.fromEntries(byStatus.map((r) => [r.status, r.count]));
  return {
    kpis: {
      total: rows.length, resolved: by[6] || 0, onHold: by[4] || 0, cancelled: by[5] || 0, escalated: by[10] || 0,
      avgResolutionSeconds, slaRate: sla.rate, slaMet: sla.met, slaBreached: sla.breached, slaSampled: false, slaSampleSize: sla.sampleSize,
    },
    byStatus,
    byCategory,
    byResolution,
    trend: { bucket, points: [...points.values()].sort((a, b) => (a.period < b.period ? -1 : 1)) },
    categoryDimension: isIT ? 'category' : 'application',
  };
}

const VIEW_KEYS = ['status', 'priority', 'assignee', 'type'];
const cleanFilters = (f) => Object.fromEntries(VIEW_KEYS.map((k) => [k, f && f[k] != null ? String(f[k]) : '']));
const viewOut = (v, u) => ({ key: `saved:${v.id}`, id: v.id, label: v.label, filters: cleanFilters(v.filters), shared: !!v.shared, owner: v.owner_name, mine: v.owner_key === u.emp_id, params: {} });

function saveView(id, body, u) {
  if (id == null) {
    const label = String(body.label || '').trim();
    if (!label) fail(400, 'View name is required');
    const row = { id: nextId('view'), dept_status: u.dept_status, label: label.slice(0, 120), owner_key: u.emp_id, owner_name: u.name, shared: !!body.shared, filters: cleanFilters(body.filters), created_at: nowStr() };
    store.views.push(row);
    return viewOut(row, u);
  }
  const row = store.views.find((v) => v.id === id) || fail(404, 'View not found');
  if (row.owner_key !== u.emp_id) fail(403, 'You can only edit your own views');
  if (body.label != null) {
    const label = String(body.label).trim();
    if (!label) fail(400, 'View name is required');
    row.label = label.slice(0, 120);
  }
  if (body.filters != null) row.filters = cleanFilters(body.filters);
  if (body.shared != null) row.shared = !!body.shared;
  return viewOut(row, u);
}

function deleteView(id, u) {
  const i = store.views.findIndex((v) => v.id === id);
  if (i < 0) fail(404, 'View not found');
  if (store.views[i].owner_key !== u.emp_id) fail(403, 'You can only delete your own views');
  store.views.splice(i, 1);
  return { id };
}

const groupCount = (id) => store.groupItems.filter((i) => i.group_id === id).length;
const groupOut = (g, u) => ({ key: `group:${g.id}`, id: g.id, label: g.label, shared: !!g.shared, owner: g.owner_name, mine: g.owner_key === u.emp_id, count: groupCount(g.id) });
const cleanTickets = (list) => [...new Set((Array.isArray(list) ? list : []).map((t) => String(t || '').trim()).filter(Boolean))];

function accessibleGroup(id, u) {
  const g = store.groups.find((x) => x.id === id) || fail(404, 'Group not found');
  if (g.dept_status !== u.dept_status || !(g.owner_key === u.emp_id || g.shared)) fail(403, 'You do not have access to this group');
  return g;
}
function ownGroup(id, u) {
  const g = store.groups.find((x) => x.id === id) || fail(404, 'Group not found');
  if (g.owner_key !== u.emp_id || g.dept_status !== u.dept_status) fail(403, 'You can only edit your own groups');
  return g;
}

function createGroup(body, u) {
  const label = String(body.label || '').trim();
  if (!label) fail(400, 'Group name is required');
  const g = { id: nextId('group'), dept_status: u.dept_status, label: label.slice(0, 120), owner_key: u.emp_id, owner_name: u.name, shared: !!body.shared, created_at: nowStr() };
  store.groups.push(g);
  cleanTickets(body.tickets).forEach((no) => store.groupItems.push({ group_id: g.id, ticket_no: no }));
  return groupOut(g, u);
}

function addToGroup(id, tickets, u) {
  const g = accessibleGroup(id, u);
  const list = cleanTickets(tickets);
  if (!list.length) fail(400, 'No tickets to add');
  list.forEach((no) => {
    if (!store.groupItems.some((i) => i.group_id === g.id && i.ticket_no === no)) store.groupItems.push({ group_id: g.id, ticket_no: no });
  });
  return groupOut(g, u);
}

function removeFromGroup(id, tickets, u) {
  const g = accessibleGroup(id, u);
  const list = cleanTickets(tickets);
  if (!list.length) fail(400, 'No tickets to remove');
  store.groupItems = store.groupItems.filter((i) => !(i.group_id === g.id && list.includes(i.ticket_no)));
  return groupOut(g, u);
}

const myNotifications = (u) => store.notifications
  .filter((n) => n.dept_status === u.dept_status && (n.recipient == null || n.recipient === u.name))
  .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.id - a.id);

const placeholderSvg = (label) => {
  const text = String(label || 'Attachment').replace(/[<>&"]/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
<rect width="640" height="420" fill="#f1f5f9"/><rect x="40" y="40" width="560" height="340" rx="16" fill="#e2e8f0"/>
<circle cx="230" cy="170" r="34" fill="#fde0b0"/><path d="M90 340l140-130 90 80 70-60 160 110z" fill="#fa9a21" opacity=".75"/>
<text x="320" y="405" font-family="sans-serif" font-size="16" fill="#64748b" text-anchor="middle">${text} (demo image)</text></svg>`;
};

function galleryImage(gid) {
  const up = UPLOADS[gid];
  if (up) {
    const bin = atob(String(up.content).replace(/^data:[^,]*,/, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: up.type });
  }
  const meta = Object.values(GALLERY).flat().find((g) => String(g.GID) === String(gid));
  return new Blob([placeholderSvg(meta?.filename)], { type: 'image/svg+xml' });
}

const asList = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean);

function sendReply(body, u) {
  const t = requireTicket(body.ticketId);
  const message = String(body.message || '');
  const files = Array.isArray(body.attachments) ? body.attachments : [];
  if (!plain(message) && !files.length) fail(400, 'Message cannot be empty.');
  const to = asList(body.to);
  const cc = asList(body.cc);
  if (!to.length) fail(400, 'Add at least one recipient.');
  const chatId = nextId('chat');
  const attachments = [];
  files.forEach((a) => {
    if (!a?.content) return;
    const GID = String(gidSeq++);
    attachments.push({ GID, filename: a.name });
    if (a.gallery) {
      UPLOADS[GID] = { type: a.type, content: a.content };
      (GALLERY[t.ticket_no] = GALLERY[t.ticket_no] || []).push({ GID, filename: a.name, label: a.name });
    }
  });
  const chat = { chat_id: chatId, chat_body: message, created_by: u.name, created_at: nowStr(), seen: 1, message_uid: null, message_id: 0, attachments };
  t.chats.push(chat);
  addHistory(t.ticket_no, u.dept_status, `replied (${plain(message)}) via TrackIT`, u.name);
  if (t.ticket_status === 2) t.ticket_status = 3;
  t.modified_at = nowStr();
  const subject = `[${t.ticket_no}] ${t.helpdesk?.subject || t.subject}`;
  return { chat, subject, to, cc, messageId: `<demo-${chatId}@example.com>`, delivered: true, mode: 'live' };
}

const CONFIG = {
  forwarderEmail: 'support-inbox@example.com',
  deptDl: { 0: ['it-support@example.com'], 1: ['it-projects@example.com'], 2: ['bi-team@example.com'] },
  mailMode: 'live',
  env: 'demo',
};

const routes = [];
const on = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`);
  routes.push({ method, re, keys, handler });
};
const num = (v) => parseInt(v, 10);

on('POST', '/auth/validate', ({ u }) => u);
on('GET', '/auth/me', ({ u }) => u);
on('GET', '/config', () => CONFIG);

on('GET', '/tickets', ({ q, u }) => listTickets(q, u));
on('GET', '/tickets/counts', ({ u }) => counts(u));
on('GET', '/tickets/merged', ({ q, u }) => merged(q, u));
on('GET', '/tickets/search', ({ q, u }) => globalSearch(q, u));
on('GET', '/tickets/categories', () => CATEGORIES.filter((c) => c.active).map(({ cat_id, cat_name }) => ({ cat_id, cat_name })).sort((a, b) => a.cat_name.localeCompare(b.cat_name)));
on('GET', '/tickets/users', ({ q, u }) => users(q.dept, u));
on('GET', '/tickets/:id', ({ p, u }) => ticketDetail(p.id, u));
on('PUT', '/tickets/:id', ({ p, b, u }) => editTicket(p.id, b, u));
on('PUT', '/tickets/:id/status', ({ p, b, u }) => setStatus(p.id, b, u));
on('PUT', '/tickets/:id/resolve', ({ p, b, u }) => resolve(p.id, b, u));
on('PUT', '/tickets/:id/assign', ({ p, b, u }) => assign(p.id, b, u));
on('PUT', '/tickets/:id/priority', ({ p, b, u }) => setPriority(p.id, b, u));
on('PUT', '/tickets/:id/type', ({ p, b, u }) => setType(p.id, b, u));
on('PUT', '/tickets/:id/category', ({ p, b, u }) => setCategory(p.id, b, u));
on('PUT', '/tickets/:id/merge', ({ p, b, u }) => mergeTicket(p.id, b, u));
on('PUT', '/tickets/:id/unmerge', ({ p, u }) => unmergeTicket(p.id, u));
on('PUT', '/tickets/:id/remarks', ({ p, b, u }) => {
  const t = requireTicket(p.id);
  Object.assign(t, { remarks: b.remarks, remarks_by: u.name, remarks_at: nowStr(), modified_at: nowStr() });
  return { ticketId: t.ticket_no };
});
on('PUT', '/tickets/:id/jira', ({ p, b, u }) => addJira(p.id, b, u));
on('DELETE', '/tickets/:id/jira', ({ p, b, u }) => removeJira(p.id, b?.link, u));
on('GET', '/tickets/:id/jira-status', ({ p }) => jiraStatus(p.id));
on('GET', '/tickets/:id/activity', ({ p }) => ({
  history: store.history.filter((h) => h.ticket_ref === p.id).sort((a, b) => String(a.date_audit).localeCompare(String(b.date_audit)) || a.id - b.id),
  turnover: store.turnover.filter((h) => h.ticket_no === p.id).sort((a, b) => String(a.assigned_at).localeCompare(String(b.assigned_at)) || a.id - b.id),
}));
on('GET', '/tickets/:id/notes', ({ p }) => store.notes.filter((n) => n.ticket_no === p.id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))));
on('POST', '/tickets/:id/notes', ({ p, b, u }) => addNote(p.id, b.body, u));
on('PUT', '/tickets/:id/notes/:noteId', ({ p, b, u }) => editNote(p.id, p.noteId, b.body, u));

on('GET', '/devices', () => [...DEVICES].sort((a, b) => (b.active - a.active) || byName(a, b)).map((d) => ({ ...d })));
on('GET', '/devices/replacements', ({ q }) => replacements(q));
on('PUT', '/devices/replacements/:id', ({ p, b }) => updateReplacement(p.id, b));

on('GET', '/cms/categories', () => CATEGORIES.map(cmsCategory).sort(byName));
on('POST', '/cms/categories', ({ b }) => saveCategory(null, b));
on('PUT', '/cms/categories/:id', ({ p, b }) => saveCategory(num(p.id), b));
on('GET', '/cms/devices', () => DEVICES.map((d) => ({ ...d })).sort(byName));
on('POST', '/cms/devices', ({ b }) => saveDevice(null, b));
on('PUT', '/cms/devices/:id', ({ p, b }) => saveDevice(num(p.id), b));

on('GET', '/reports', ({ q, u }) => reports(q, u));
on('GET', '/reports/summary', ({ q, u }) => summary(q, u));
on('GET', '/reports/export', ({ q, u }) => exportReports(q, u));

on('GET', '/views', ({ u }) => store.views.filter((v) => v.owner_key === u.emp_id || (v.shared && v.dept_status === u.dept_status)).map((v) => viewOut(v, u)));
on('POST', '/views', ({ b, u }) => saveView(null, b, u));
on('PUT', '/views/:id', ({ p, b, u }) => saveView(num(p.id), b, u));
on('DELETE', '/views/:id', ({ p, u }) => deleteView(num(p.id), u));

on('GET', '/groups', ({ u }) => store.groups.filter((g) => g.dept_status === u.dept_status && (g.owner_key === u.emp_id || g.shared)).map((g) => groupOut(g, u)));
on('POST', '/groups', ({ b, u }) => createGroup(b, u));
on('PUT', '/groups/:id', ({ p, b, u }) => {
  const g = ownGroup(num(p.id), u);
  if (b.label != null) {
    const label = String(b.label).trim();
    if (!label) fail(400, 'Group name is required');
    g.label = label.slice(0, 120);
  }
  if (b.shared != null) g.shared = !!b.shared;
  return groupOut(g, u);
});
on('DELETE', '/groups/:id', ({ p, u }) => {
  const g = ownGroup(num(p.id), u);
  store.groupItems = store.groupItems.filter((i) => i.group_id !== g.id);
  store.groups = store.groups.filter((x) => x.id !== g.id);
  return { id: g.id };
});
on('POST', '/groups/:id/tickets', ({ p, b, u }) => addToGroup(num(p.id), b.tickets, u));
on('POST', '/groups/:id/tickets/remove', ({ p, b, u }) => removeFromGroup(num(p.id), b.tickets, u));

const slaOut = (u) => ({ dept_status: u.dept_status, department: DEPTS[u.dept_status].name, targets: { ...targetsFor(u.dept_status) } });
on('GET', '/settings/sla', ({ u }) => {
  if (u.dept_status === 0) fail(403, 'SLA targets are not used by IT Support.');
  return slaOut(u);
});
on('PUT', '/settings/sla', ({ b, u }) => {
  if (u.dept_status === 0) fail(403, 'SLA targets are not used by IT Support.');
  const next = {};
  for (const k of ['P1', 'P2', 'P3']) {
    const n = Number(b?.[k]);
    if (!Number.isInteger(n) || n < 1 || n > 60) fail(400, `${k} must be a whole number of days between 1 and 60.`);
    next[k] = n;
  }
  store.slaTargets[u.dept_status] = next;
  return slaOut(u);
});

on('GET', '/notifications', ({ q, u }) => myNotifications(u).slice(0, parseInt(q.limit) || 20));
on('GET', '/notifications/count', ({ u }) => ({ count: myNotifications(u).filter((n) => !n.is_read).length }));
on('PUT', '/notifications/read-all', ({ u }) => { myNotifications(u).forEach((n) => { n.is_read = 1; }); return { ok: true }; });
on('PUT', '/notifications/:id/read', ({ p, u }) => {
  const n = myNotifications(u).find((x) => x.id === num(p.id));
  if (n) n.is_read = 1;
  return { id: num(p.id) };
});

on('POST', '/email/send', ({ b, u }) => sendReply(b, u));
on('GET', '/email/gallery/image/:gid', ({ p }) => ({ __blob: galleryImage(p.gid) }));
on('GET', '/email/gallery/:id', ({ p }) => (GALLERY[p.id] || []).map((g) => ({ GID: g.GID, filename: g.filename, label: g.label })));
on('POST', '/email/thread', () => ({ thread: [], inserted: 0 }));

const canceled = () => Object.assign(new Error('canceled'), { name: 'CanceledError', code: 'ERR_CANCELED', __CANCEL__: true });

const wait = (signal) => new Promise((done, abort) => {
  if (signal?.aborted) { abort(canceled()); return; }
  const id = setTimeout(done, 150 + Math.floor(Math.random() * 150));
  signal?.addEventListener?.('abort', () => { clearTimeout(id); abort(canceled()); }, { once: true });
});

async function dispatch(method, url, body, config = {}) {
  await wait(config.signal);
  const [path, qs] = String(url).split('?');
  const q = { ...Object.fromEntries(new URLSearchParams(qs || '')), ...(config.params || {}) };
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = path.match(r.re);
    if (!m) continue;
    const p = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const result = r.handler({ p, q, b: body || {}, u: getDemoUser() });
    if (result && result.__blob) return { status: 200, data: result.__blob };
    return { status: 200, data: { success: true, data: clone(result) } };
  }
  throw new HttpError(404, `No demo route for ${method} ${path}`);
}

const api = {
  get: (url, config = {}) => dispatch('GET', url, undefined, config),
  delete: (url, config = {}) => dispatch('DELETE', url, config.data, config),
  post: (url, body, config = {}) => dispatch('POST', url, body, config),
  put: (url, body, config = {}) => dispatch('PUT', url, body, config),
};

export default api;
