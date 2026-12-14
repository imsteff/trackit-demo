import { PERSONAS } from './demoAuth';

function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = prng(20261102);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
const chance = (p) => rand() < p;
const weighted = (pairs) => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [v, w] of pairs) { r -= w; if (r <= 0) return v; }
  return pairs[pairs.length - 1][0];
};

const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
export const nowStr = () => fmt(new Date());
const parse = (s) => new Date(String(s).replace(' ', 'T'));
const addMin = (s, m) => fmt(new Date(parse(s).getTime() + m * 60000));
const workHour = (d) => { d.setHours(int(8, 18), int(0, 59), int(0, 59), 0); return d; };
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return workHour(d); };
const minutesAgo = (m) => fmt(new Date(Date.now() - m * 60000));

export const DEPTS = {
  0: { slug: 'it-department', name: 'IT Support', team: 'IT Support' },
  1: { slug: 'it-projects-development', name: 'IT Projects', team: 'IT Projects' },
  2: { slug: 'business-intelligence', name: 'Business Intelligence', team: 'Business Intelligence' },
};
export const SLUG_TO_DEPT = Object.fromEntries(Object.entries(DEPTS).map(([k, v]) => [v.slug, Number(k)]));

export const STAFF = {
  0: ['Morgan Lee', 'Diego Santos', 'Aisha Khan', 'Ethan Brooks', 'Lena Fischer'],
  1: ['Jordan Rivera', 'Priya Nair', 'Sam Okafor', 'Mei Tanaka', 'Lucas Moreau'],
  2: ['Grace Lim', 'Daniel Cho', 'Fatima Zahra', 'Noah Klein'],
};

const REPORTERS = [
  'Reyna Ortiz', 'Kofi Mensah', 'Hana Suzuki', 'Omar Haddad', 'Bea Santos', 'Nadia Gomez', 'Tom Becker',
  'Lucia Ferrari', 'Ivan Petrov', 'Chloe Martin', 'Ravi Iyer', 'Sofia Rossi', 'Marcus Webb', 'Elena Duarte',
  'Yusuf Demir', 'Anna Kowalski', 'Ben Carter', 'Julia Weber', 'Kenji Ito', 'Maya Patel',
];

const emailOf = (name) => `${name.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.')}@example.com`;

export const OUTLETS = [
  { code: 'DTB-01', name: 'Downtown Branch' },
  { code: 'HBR-04', name: 'Harbor Outlet' },
  { code: 'UPT-09', name: 'Uptown Store' },
  { code: 'APK-02', name: 'Airport Kiosk' },
  { code: 'LKS-06', name: 'Lakeside Branch' },
  { code: 'RVS-11', name: 'Riverside Plaza' },
  { code: 'MKT-03', name: 'Market Square' },
  { code: 'NHL-07', name: 'North Hills' },
  { code: 'STN-05', name: 'Central Station' },
  { code: 'GRV-12', name: 'Greenview Mall' },
];

export const CATEGORIES = [
  { cat_id: 1, cat_name: 'Hardware', active: true },
  { cat_id: 2, cat_name: 'Network', active: true },
  { cat_id: 3, cat_name: 'POS / Terminal', active: true },
  { cat_id: 4, cat_name: 'Account / Access', active: true },
  { cat_id: 5, cat_name: 'Printer', active: true },
  { cat_id: 6, cat_name: 'Display / TV', active: true },
  { cat_id: 7, cat_name: 'CCTV', active: true },
  { cat_id: 8, cat_name: 'Power / UPS', active: true },
  { cat_id: 9, cat_name: 'Software', active: true },
  { cat_id: 10, cat_name: 'Legacy Kiosk', active: false },
];

export const DEVICES = [
  { id: 1, name: 'Receipt Printer', active: true },
  { id: 2, name: 'Card Reader', active: true },
  { id: 3, name: 'Barcode Scanner', active: true },
  { id: 4, name: 'Monitor', active: true },
  { id: 5, name: 'Keyboard', active: true },
  { id: 6, name: 'Mouse', active: true },
  { id: 7, name: 'Router', active: true },
  { id: 8, name: 'Access Point', active: true },
  { id: 9, name: 'UPS Battery', active: true },
  { id: 10, name: 'Label Printer', active: true },
  { id: 11, name: 'POS Terminal', active: true },
  { id: 12, name: 'CRT Monitor', active: false },
];

const IT_ISSUES = [
  { cat: 3, title: 'POS terminal not printing receipts', desc: 'Terminal 2 accepts payment but no receipt comes out.\nPaper roll was replaced, still nothing prints.', dev: 1 },
  { cat: 2, title: 'Intermittent network drops', desc: 'Wi-Fi drops every 20 minutes or so across the floor.\nCard terminals disconnect mid-transaction.', dev: 8 },
  { cat: 1, title: 'Back office PC will not boot', desc: 'PC powers on but stops at the manufacturer logo.\nCannot run end-of-day reports locally.', dev: 4 },
  { cat: 5, title: 'Label printer prints blank labels', desc: 'Labels feed through blank after last night\'s update.\nUsing handwritten tags as a workaround.', dev: 10 },
  { cat: 4, title: 'New hire cannot log into POS', desc: 'Account was created yesterday but the terminal says invalid credentials.\nNew cashier cannot start the shift.', dev: null },
  { cat: 3, title: 'Card reader not detecting chip cards', desc: 'Chip cards fail on the first two tries, tap works fine.\nQueue is building up at peak hours.', dev: 2 },
  { cat: 6, title: 'Display TV showing no signal', desc: 'Main promo screen shows "No Signal" since opening.\nHDMI cable was reseated already.', dev: 4 },
  { cat: 7, title: 'CCTV camera 3 offline', desc: 'Camera 3 (cash area) shows a black feed on the recorder.\nOther cameras are fine.', dev: null },
  { cat: 8, title: 'UPS beeping continuously', desc: 'UPS under the counter keeps beeping and shows a battery warning.\nWorried it will not hold during a brownout.', dev: 9 },
  { cat: 3, title: 'Barcode scanner not reading items', desc: 'Handheld scanner lights up but does not register barcodes.\nTried a different USB port.', dev: 3 },
  { cat: 2, title: 'Slow internet at the counter', desc: 'Transactions take 30+ seconds to approve.\nSpeed test shows under 2 Mbps.', dev: 7 },
  { cat: 9, title: 'POS app crashes on refund', desc: 'POS app closes whenever we process a refund over 5,000.\nHappens on both terminals.', dev: null },
  { cat: 1, title: 'Keyboard keys unresponsive', desc: 'Several keys on the back office keyboard do not register.\nSpilled coffee last week.', dev: 5 },
  { cat: 5, title: 'Receipt printer paper jam', desc: 'Printer jams every few receipts.\nCleaned it but the issue persists.', dev: 1 },
  { cat: 4, title: 'Password reset for supervisor account', desc: 'Supervisor is locked out after too many attempts.\nNeeds access for the cash count.', dev: null },
  { cat: 6, title: 'Queue display stuck on old number', desc: 'Queue display freezes on one number and needs a restart every hour.', dev: null },
];

const APPS = {
  1: ['Customer Portal', 'Mobile App', 'Payments API', 'Reports Module', 'Admin Console', 'Batch Scheduler', 'Notification Service'],
  2: ['Analytics Dashboard', 'Data Warehouse', 'Fraud Console', 'KPI Reports', 'Risk Engine'],
};

const HELPDESK_ISSUES = {
  1: [
    { title: 'Settlement report shows wrong totals', app: 'Reports Module', desc: 'The daily settlement report total does not match the sum of the rows.', exp: 'Grand total equals the sum of all rows for the selected date.', steps: '1. Open Reports > Settlement\n2. Pick yesterday\n3. Compare total against the exported CSV' },
    { title: 'Password reset email never arrives', app: 'Customer Portal', desc: 'Users report that the password reset email is not delivered, even in spam.', exp: 'Reset email arrives within a minute.', steps: '1. Go to the login page\n2. Click Forgot password\n3. Enter a valid account email' },
    { title: 'API latency spikes during peak hours', app: 'Payments API', desc: 'Response times exceed 3 seconds between 6 and 8 PM.', exp: 'p95 latency stays under 500 ms.', steps: 'Run the load test profile against /orders at peak traffic.' },
    { title: 'Export button unresponsive on Safari', app: 'Reports Module', desc: 'CSV export does nothing on Safari. Works on Chrome and Edge.', exp: 'Export downloads on all supported browsers.', steps: '1. Open Reports in Safari\n2. Click Export' },
    { title: 'Scheduled job stopped running', app: 'Batch Scheduler', desc: 'The nightly reconciliation job has not run for two days.', exp: 'Job runs at 02:00 daily and logs completion.', steps: 'Check scheduler history for the reconciliation job.' },
    { title: 'Push notifications delayed by hours', app: 'Notification Service', desc: 'Promo push notifications arrive several hours late on Android.', exp: 'Pushes arrive within a minute of sending.', steps: '1. Send a test push from Admin Console\n2. Watch an Android test device' },
    { title: 'App crashes when uploading a photo ID', app: 'Mobile App', desc: 'The app closes right after selecting a photo during verification.', exp: 'Photo uploads and verification continues.', steps: '1. Start verification\n2. Choose a photo from the gallery' },
    { title: 'Admin role cannot edit promo banners', app: 'Admin Console', desc: 'Users with the Marketing Admin role get "Forbidden" when editing banners.', exp: 'Marketing Admins can edit and publish banners.', steps: '1. Log in as a Marketing Admin\n2. Open Banners\n3. Click Edit on any banner' },
    { title: 'Duplicate transactions in history', app: 'Customer Portal', desc: 'Some users see the same deposit listed twice in their history.', exp: 'Each transaction appears once.', steps: 'Open transaction history for the sample accounts in the attached list.' },
    { title: 'Date filter ignores the end date', app: 'Reports Module', desc: 'Filtering by a date range returns rows after the selected end date.', exp: 'Only rows within the range are returned.', steps: '1. Set a range of last week\n2. Scroll to the bottom of the results' },
  ],
  2: [
    { title: 'Dashboard totals off by one day', app: 'Analytics Dashboard', desc: 'Daily totals appear shifted by a day, likely a timezone conversion issue.', exp: 'Totals match the local business day.', steps: 'Compare the dashboard total with the raw export for any day.' },
    { title: 'Suspicious login attempts not flagged', app: 'Fraud Console', desc: 'Multiple failed logins from a new location did not raise an alert.', exp: 'Account is flagged and an alert is raised to the risk team.', steps: 'Review session logs for the sample account in the Fraud Console.' },
    { title: 'Warehouse load failed overnight', app: 'Data Warehouse', desc: 'The overnight ETL load failed on the transactions table.', exp: 'Load completes before 06:00 with no errors.', steps: 'Check the ETL run log for last night.' },
    { title: 'KPI report missing the new branches', app: 'KPI Reports', desc: 'The weekly KPI report does not include the three branches opened this month.', exp: 'All active branches appear in the report.', steps: 'Generate the weekly KPI report and look for Greenview Mall.' },
    { title: 'Risk score not updating', app: 'Risk Engine', desc: 'Risk scores have not changed since Monday for any account.', exp: 'Scores refresh every hour.', steps: 'Look at the last_scored timestamp in the Risk Engine admin page.' },
    { title: 'Chart colors swapped in the export', app: 'Analytics Dashboard', desc: 'Exported PNG charts use different colors from the on-screen version.', exp: 'Exports look the same as the dashboard.', steps: 'Export any stacked chart as PNG.' },
  ],
};

const IT_REPLIES = [
  'Please try restarting the device and let us know if the issue persists.',
  'We have scheduled a technician visit for tomorrow morning.',
  'Can you send a photo of the error on the screen?',
  'Remote session done, please check if it works now.',
  'A replacement unit has been dispatched to your branch.',
];
const OUTLET_REPLIES = [
  'Restarted it twice, still the same.',
  'Attached a photo of the screen.',
  'Thank you, it works now.',
  'The technician has not arrived yet, any update?',
  'This is affecting our sales, please prioritize.',
];
const HD_REPLIES = [
  'Thanks for the report. We can reproduce this on staging and are looking into it.',
  'Could you share the account ID and the exact time it happened?',
  'A fix is in review and should go out with the next release.',
  'We deployed a patch. Can you confirm on your side?',
];
const HD_CUSTOMER = [
  'Here are the details you asked for.',
  'Still happening this morning.',
  'Confirmed fixed, thank you!',
  'Any update on this one?',
];
const NOTE_BODIES = [
  'Checked the logs, nothing unusual before the error.',
  'Spoke with the reporter by phone, issue started after the update.',
  'Waiting on the vendor for a firmware fix.',
  'Same root cause as last month\'s incident, see the linked ticket.',
  'Reproduced on staging with the sample data.',
  'Escalated internally, follow up on Friday.',
];
const ROOT_CAUSES = [
  'Faulty hardware component.', 'Outdated firmware.', 'Misconfigured network settings.', 'Expired credentials.',
  'Loose cable connection.', 'Bug introduced in the last release.', 'Missing database index.', 'Third-party service outage.',
];
const RESOLUTIONS = [
  'Replaced the faulty unit and tested.', 'Updated firmware and rebooted.', 'Reconfigured settings and confirmed with the reporter.',
  'Reset credentials and confirmed access.', 'Reseated the cable and monitored for an hour.', 'Deployed a hotfix to production.',
  'Added the index; response times are back to normal.', 'Vendor restored service; verified end to end.',
];

const JIRA_KEYS = ['PROJ', 'DATA'];

let gidSeq = 9000;
export const GALLERY = {};

function itDetails(issue, outlet, reporter) {
  const rows = [
    ['Outlet', outlet.name],
    ['Outlet Code', outlet.code],
    ['Reported By', reporter],
    ['Outlet Email', `${outlet.code.toLowerCase().replace('-', '')}@example.com`],
    ['Category', CATEGORIES.find((c) => c.cat_id === issue.cat)?.cat_name || ''],
  ];
  const body = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  const desc = issue.desc.replace(/\n/g, '<br>');
  return `<table><tr><th colspan="2">${issue.title.toUpperCase()}</th></tr>${body}<tr><td colspan="2">${desc}</td></tr></table>`;
}

const STATUS_LABEL = {
  1: 'Waiting', 2: 'Customer Replied', 3: 'In Progress', 4: 'On Hold',
  5: 'Cancelled', 6: 'Resolved', 7: 'Merged', 8: 'For Verification', 10: 'Escalated',
};
export { STATUS_LABEL };

export const store = {
  tickets: [],
  notes: [],
  history: [],
  turnover: [],
  replacements: [],
  groups: [],
  groupItems: [],
  views: [],
  notifications: [],
  slaTargets: { 1: { P1: 1, P2: 3, P3: 5 }, 2: { P1: 1, P2: 2, P3: 4 } },
  seq: { ticket: 0, chat: 1, note: 1, history: 1, turnover: 1, replacement: 1, group: 1, view: 1, notification: 1 },
};

export const nextId = (k) => store.seq[k]++;

export function addHistory(ticketNo, dept, action, by, at = nowStr()) {
  store.history.push({ id: nextId('history'), ticket_ref: ticketNo, department: DEPTS[dept]?.team || '', action, date_audit: at, audit_by: by });
}

export function addTurnover(ticketNo, dept, by, to, at = nowStr()) {
  store.turnover.push({ id: nextId('turnover'), ticket_no: ticketNo, department: DEPTS[dept]?.team || '', assigned_by: by, assigned_to: to, assigned_at: at });
}

function makeChat(t, by, at, body, outgoing, withImage) {
  const id = nextId('chat');
  const attachments = [];
  if (withImage) {
    const GID = String(gidSeq++);
    const filename = pick(['screen-photo.jpg', 'error-message.png', 'device-label.jpg', 'screenshot.png']);
    attachments.push({ GID, filename });
    (GALLERY[t.ticket_no] = GALLERY[t.ticket_no] || []).push({ GID, filename, label: t.subject || 'Attachment' });
  }
  return {
    chat_id: id, chat_body: body, created_by: by, created_at: at, seen: 1,
    message_uid: outgoing ? null : `uid-${id}`, message_id: outgoing ? 0 : 1000 + id, attachments,
  };
}

function buildTicket(dept, createdAt, status, opts = {}) {
  const team = STAFF[dept];
  const reporter = pick(REPORTERS);
  const t = {
    ticket_id: 0, ticket_no: '', subject: '', ticket_status: status, dept_status: dept, read_status: 1, old_status: null,
    cat_id: null, merged_to: null, outlet_code: '', outlet_name: '', assigned_to: '', details: '', edited_description: null,
    root_cause: '', resolution: '', remarks: '', resolution_type: 0, device_replacement: 0, device_qty: 0, ticket_order: 0,
    created_at: createdAt, modified_at: createdAt, modified_by: '', resolved_by: '', resolved_date: null,
    jira_ticket: '', remarks_by: '', remarks_at: null, jira_by: '', jira_at: null,
    helpdesk: null, meta: [], chats: [],
  };

  let issue;
  if (dept === 0) {
    issue = opts.issue || pick(IT_ISSUES);
    const outlet = opts.outlet || pick(OUTLETS);
    t.subject = issue.title;
    t.cat_id = issue.cat;
    t.outlet_code = outlet.code;
    t.outlet_name = outlet.name;
    t.details = itDetails(issue, outlet, reporter);
    t.resolution_type = chance(0.35) ? 1 : 0;
    t.meta = [{ meta_key: 'recipients', meta_value: `${outlet.code.toLowerCase().replace('-', '')}@example.com` }];
    t._issue = issue;
  } else {
    issue = opts.issue || pick(HELPDESK_ISSUES[dept]);
    t.subject = issue.title;
    t.cat_id = null;
    const priority = opts.priority || weighted([['P1', 2], ['P2', 4], ['P3', 5]]);
    t.helpdesk = {
      subject: issue.title, priority: `[${priority}]`, application: issue.app,
      incident_date: addMin(createdAt, -int(10, 180)), created_by: reporter,
      description: issue.desc, expected_behavior: issue.exp, steps_to_replicate: issue.steps.replace(/\n/g, '<br>'),
    };
    t.meta = [{ meta_key: 'recipients', meta_value: emailOf(reporter) }];
    if (chance(0.3)) t.meta.push({ meta_key: 'cc', meta_value: emailOf(pick(REPORTERS)) });
  }
  t._reporter = reporter;

  const needsAssignee = [3, 4, 6, 8, 10].includes(status) || (status === 2 && chance(0.7)) || (status === 1 && chance(0.25)) || status === 5 && chance(0.5);
  if (opts.assignee !== undefined) t.assigned_to = opts.assignee;
  else if (needsAssignee) t.assigned_to = pick(team);
  return t;
}

function lifecycle(t, opts = {}) {
  const dept = t.dept_status;
  const team = STAFF[dept];
  const admin = team[0];
  const created = t.created_at;
  const now = Date.now();
  const cap = (s) => (parse(s).getTime() > now ? fmt(new Date(now - 60000)) : s);
  let cursor = created;

  const isIT = dept === 0;
  const replies = isIT ? IT_REPLIES : HD_REPLIES;
  const customer = isIT ? OUTLET_REPLIES : HD_CUSTOMER;

  t.chats.push(makeChat(t, t._reporter, created, isIT ? `Hi IT, ${t._issue.desc.split('\n')[0].toLowerCase()}` : `Reported via the helpdesk form: ${t.helpdesk.description}`, false, chance(0.35)));

  if (t.assigned_to) {
    cursor = cap(addMin(cursor, int(5, 240)));
    addHistory(t.ticket_no, dept, `Assigned ticket to ${t.assigned_to}`, admin, cursor);
    addTurnover(t.ticket_no, dept, admin, t.assigned_to, cursor);
    if (t.ticket_status !== 1 && t.ticket_status !== 2) {
      addHistory(t.ticket_no, dept, `ticket status has been updated to In Progress`, t.assigned_to, cursor);
    }
  }

  const exchanges = opts.exchanges ?? int(0, 3);
  for (let i = 0; i < exchanges; i++) {
    cursor = cap(addMin(cursor, int(20, 600)));
    const who = t.assigned_to || admin;
    const msg = pick(replies);
    t.chats.push(makeChat(t, who, cursor, msg, true, false));
    addHistory(t.ticket_no, dept, `replied (${msg}) via TrackIT`, who, cursor);
    if (i < exchanges - 1 || t.ticket_status === 2) {
      cursor = cap(addMin(cursor, int(10, 300)));
      const back = pick(customer);
      t.chats.push(makeChat(t, t._reporter, cursor, back, false, chance(0.2)));
      addHistory(t.ticket_no, dept, `replied (${back}) via email`, t._reporter, cursor);
    }
  }

  if (t.ticket_status === 4) {
    cursor = cap(addMin(cursor, int(30, 300)));
    addHistory(t.ticket_no, dept, `ticket status has been updated to On Hold`, t.assigned_to, cursor);
    t.remarks = pick(['Waiting for spare parts.', 'Waiting on vendor response.', 'Reporter on leave until next week.']);
    t.remarks_by = t.assigned_to; t.remarks_at = cursor;
  }
  if (t.ticket_status === 8) {
    cursor = cap(addMin(cursor, int(30, 300)));
    addHistory(t.ticket_no, dept, `ticket status has been updated to For Verification`, t.assigned_to, cursor);
  }
  if (t.ticket_status === 10) {
    cursor = cap(addMin(cursor, int(60, 900)));
    addHistory(t.ticket_no, dept, `ticket status has been updated to Escalated`, t.assigned_to, cursor);
    t.remarks = 'Escalated to the vendor for a hardware swap.'; t.remarks_by = t.assigned_to; t.remarks_at = cursor;
  }
  if (t.ticket_status === 5) {
    cursor = cap(addMin(cursor, int(30, 900)));
    addHistory(t.ticket_no, dept, `ticket status has been updated to Cancelled`, t.assigned_to || admin, cursor);
    t.remarks = pick(['Duplicate report.', 'Not an incident, routed to procurement.', 'Reporter withdrew the request.']);
    t.remarks_by = t.assigned_to || admin; t.remarks_at = cursor;
  }
  if (t.ticket_status === 6) {
    const p = t.helpdesk ? t.helpdesk.priority : '';
    const fast = /P1/.test(p) ? [60, 900] : /P2/.test(p) ? [120, 2400] : [180, 4800];
    cursor = cap(addMin(cursor, int(...(isIT ? [60, 2600] : fast))));
    t.root_cause = pick(ROOT_CAUSES);
    t.resolution = pick(RESOLUTIONS);
    t.remarks = t.resolution;
    t.resolved_by = t.assigned_to;
    t.resolved_date = cursor;
    addHistory(t.ticket_no, dept, `${t.ticket_no} has been resolved by ${t.assigned_to}`, t.assigned_to, cursor);
    if (isIT && t._issue.dev && chance(0.55)) {
      const qty = int(1, 2);
      t.device_replacement = 1;
      t.device_qty = qty;
      store.replacements.push({ id: nextId('replacement'), ticket_no: t.ticket_no, devId: t._issue.dev, qty });
      if (chance(0.25)) store.replacements.push({ id: nextId('replacement'), ticket_no: t.ticket_no, devId: pick([5, 6, 3]), qty: 1 });
    }
  }

  t.modified_at = cursor;
  t.modified_by = t.assigned_to || '';

  if (!isIT && dept === 1 && chance(0.3)) {
    const n = int(100, 480);
    const links = [`https://example.atlassian.net/browse/PROJ-${n}`];
    if (chance(0.25)) links.push(`https://example.atlassian.net/browse/PROJ-${n + int(1, 30)}`);
    t.jira_ticket = links.join(',');
    t.jira_by = t.assigned_to || admin;
    t.jira_at = addMin(created, 90) > nowStr() ? created : addMin(created, 90);
  }
  if (dept === 2 && chance(0.25)) {
    t.jira_ticket = `https://example.atlassian.net/browse/DATA-${int(20, 140)}`;
    t.jira_by = t.assigned_to || admin; t.jira_at = created;
  }

  if (chance(isIT ? 0.3 : 0.4)) {
    const count = int(1, 2);
    for (let i = 0; i < count; i++) {
      store.notes.push({
        note_id: nextId('note'), note_body: pick(NOTE_BODIES), ticket_no: t.ticket_no,
        created_at: cap(addMin(created, int(30, 1200))), created_by: t.assigned_to || admin,
      });
    }
  }
}

function seed() {
  const specs = [];

  const ACTIVE_MIX = {
    0: [[1, 6], [2, 3], [3, 7], [4, 2], [8, 3], [10, 2]],
    1: [[1, 6], [2, 3], [3, 8], [4, 2]],
    2: [[1, 4], [2, 2], [3, 4], [4, 1]],
  };
  const ACTIVE_COUNT = { 0: 26, 1: 24, 2: 13 };
  const HIST_COUNT = { 0: 170, 1: 140, 2: 70 };

  for (const dept of [0, 1, 2]) {
    for (let i = 0; i < ACTIVE_COUNT[dept]; i++) {
      const status = weighted(ACTIVE_MIX[dept]);
      const age = status === 1 ? int(0, 3) : int(0, 12);
      const created = age === 0 ? minutesAgo(int(20, 300)) : fmt(daysAgo(age));
      specs.push({ dept, status, created });
    }
    for (let i = 0; i < HIST_COUNT[dept]; i++) {
      const status = weighted(dept === 0 ? [[6, 80], [5, 8], [10, 4]] : [[6, 85], [5, 10]]);
      specs.push({ dept, status, created: fmt(daysAgo(int(5, 200))) });
    }
    for (let i = 0; i < (dept === 2 ? 3 : 5); i++) {
      specs.push({ dept, status: 7, created: fmt(daysAgo(int(1, 40))) });
    }
  }

  specs.sort((a, b) => (a.created < b.created ? -1 : 1));

  const tickets = specs.map((s, i) => {
    const t = buildTicket(s.dept, s.created, s.status === 7 ? 6 : s.status);
    t.ticket_id = i + 1;
    t.ticket_no = `TKT-${100000 + i + 1}`;
    t._wantMerged = s.status === 7;
    return t;
  });
  store.seq.ticket = tickets.length + 1;

  tickets.forEach((t) => {
    if (t._wantMerged) {
      t.ticket_status = 1;
      t.assigned_to = '';
      lifecycle(t, { exchanges: 0 });
    } else {
      lifecycle(t);
    }
  });

  tickets.filter((t) => t._wantMerged).forEach((t) => {
    const parent = tickets.find((p) => p.dept_status === t.dept_status && !p._wantMerged && [1, 2, 3, 4, 8].includes(p.ticket_status) && p.created_at <= nowStr() && p.ticket_no !== t.ticket_no);
    if (!parent) return;
    t.ticket_status = 7;
    t.merged_to = parent.ticket_no;
    t.old_status = 1;
    t.modified_by = STAFF[t.dept_status][0];
    addHistory(t.ticket_no, t.dept_status, `${t.ticket_no} has been merged to ${parent.ticket_no}`, t.modified_by, t.modified_at);
  });

  for (const dept of [0, 1, 2]) {
    const lead = STAFF[dept][0];
    const mine = tickets.filter((t) => t.dept_status === dept && t.assigned_to === lead && [1, 2, 3, 4, 8, 10].includes(t.ticket_status));
    if (mine.length < 4) {
      tickets
        .filter((t) => t.dept_status === dept && [3, 2].includes(t.ticket_status) && t.assigned_to !== lead)
        .slice(0, 4 - mine.length)
        .forEach((t) => { t.assigned_to = lead; });
    }
  }
  const priya = tickets.filter((t) => t.dept_status === 1 && t.ticket_status === 3).slice(0, 3);
  priya.forEach((t) => { t.assigned_to = 'Priya Nair'; });

  tickets.forEach((t) => { delete t._wantMerged; });
  store.tickets = tickets;

  const ownerOf = (persona) => PERSONAS[persona];
  const addGroup = (dept, label, owner, shared, picks) => {
    const id = nextId('group');
    store.groups.push({ id, dept_status: dept, label, owner_key: owner.emp_id, owner_name: owner.name, shared, created_at: nowStr() });
    picks.forEach((no) => store.groupItems.push({ group_id: id, ticket_no: no }));
  };
  const deptTickets = (dept, statuses) => tickets.filter((t) => t.dept_status === dept && statuses.includes(t.ticket_status));

  addGroup(1, 'Release 4.2 blockers', ownerOf('projects-admin'), true, deptTickets(1, [1, 2, 3]).slice(-4).map((t) => t.ticket_no));
  addGroup(1, 'Payments follow-ups', ownerOf('projects-admin'), false, deptTickets(1, [3, 4, 6]).filter((t) => t.helpdesk?.application === 'Payments API').slice(-3).map((t) => t.ticket_no));
  addGroup(1, 'My research list', ownerOf('projects-staff'), false, deptTickets(1, [1, 3]).slice(0, 2).map((t) => t.ticket_no));
  addGroup(0, 'North cluster visits', ownerOf('it-admin'), true, deptTickets(0, [1, 3, 8]).filter((t) => ['NHL-07', 'UPT-09', 'RVS-11'].includes(t.outlet_code)).slice(-5).map((t) => t.ticket_no));
  addGroup(0, 'Hardware swaps pending', ownerOf('it-admin'), false, deptTickets(0, [3, 4, 10]).slice(-4).map((t) => t.ticket_no));
  addGroup(2, 'Month-end data checks', ownerOf('bi-admin'), true, deptTickets(2, [1, 2, 3]).slice(-3).map((t) => t.ticket_no));

  const addView = (dept, label, owner, shared, filters) => {
    store.views.push({ id: nextId('view'), dept_status: dept, label, owner_key: owner.emp_id, owner_name: owner.name, shared, filters, created_at: nowStr() });
  };
  addView(1, 'P1 waiting', ownerOf('projects-admin'), true, { status: [1, 2], priority: ['P1'], assignee: [], type: [] });
  addView(1, 'On hold', ownerOf('projects-admin'), false, { status: [4], priority: [], assignee: [], type: [] });
  addView(1, 'Sam and Mei', ownerOf('projects-staff'), false, { status: [], priority: [], assignee: ['Sam Okafor', 'Mei Tanaka'], type: [] });
  addView(0, 'On-site in progress', ownerOf('it-admin'), true, { status: [3], priority: [], assignee: [], type: [1] });
  addView(0, 'For verification', ownerOf('it-admin'), false, { status: [8], priority: [], assignee: [], type: [] });
  addView(2, 'Urgent data issues', ownerOf('bi-admin'), true, { status: [1, 2, 3], priority: ['P1', 'P2'], assignee: [], type: [] });

  for (const persona of Object.values(PERSONAS)) {
    const dept = persona.dept_status;
    const theirs = tickets.filter((t) => t.dept_status === dept && t.assigned_to === persona.name && [1, 2, 3, 4, 8, 10].includes(t.ticket_status)).slice(-6);
    theirs.forEach((t, i) => {
      const type = pick(['assigned', 'reply', 'status']);
      const title = type === 'assigned' ? `${t.ticket_no} was assigned to you` : type === 'reply' ? `New reply on ${t.ticket_no}` : `${t.ticket_no} status changed`;
      store.notifications.push({
        id: nextId('notification'), dept_status: dept, recipient: persona.name, type, ticket_id: t.ticket_no,
        title, body: t.subject, is_read: i < 2 ? 1 : 0, created_by: STAFF[dept][1], created_at: minutesAgo(int(5, 60 * 48)),
      });
    });
  }
}

seed();

export function findTicket(no) {
  return store.tickets.find((t) => t.ticket_no === no);
}

export function categoryName(id) {
  return CATEGORIES.find((c) => c.cat_id === Number(id))?.cat_name || null;
}
