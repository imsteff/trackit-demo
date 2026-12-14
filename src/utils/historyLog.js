
export const MAX_DETAIL = 300;

export function stripMimeNoise(text) {
  return String(text ?? '')

    .replace(/--[\s\S]+?quoted-printable/gi, ' ')
    .replace(/Content-(?:Type|Transfer-Encoding|Disposition|ID):[^\n]*/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[A-Za-z0-9+/]{40,}={0,2}/g, (run) => {
      const padded = run.endsWith('=');
      const mixed = /[a-z]/.test(run) && /[A-Z]/.test(run) && /[0-9]/.test(run);
      return padded || mixed ? ' ' : run;
    })

    .replace(/=[0-9A-F]{2}/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function insideParens(text) {
  const m = String(text ?? '').match(/\(([\s\S]*)\)/);
  return m ? m[1] : '';
}

function statusVisual(label) {
  const l = label.toLowerCase();
  if (l.includes('cancel')) return { icon: 'ti-circle-x', tone: 'text-[#dc2626]' };
  if (l.includes('resolve')) return { icon: 'ti-circle-check', tone: 'text-[#16a34a]' };
  if (l.includes('hold')) return { icon: 'ti-player-pause', tone: 'text-[#7c3aed]' };
  return { icon: 'ti-arrow-right-circle', tone: 'text-[#2563eb]' };
}

const afterPrefix = (prefix, title, icon, tone) => ({
  id: title,
  test: (lower) => lower.startsWith(prefix.toLowerCase()),
  build: (action) => ({ title, detail: action.slice(prefix.length).trim(), icon, tone }),
});

export const RULES = [
  afterPrefix('Assigned ticket to ', 'Assigned', 'ti-user-check', 'text-[#7c3aed]'),

  {
    id: 'reopened',
    test: (l) => l === 'ticket has been reopened',
    build: () => ({ title: 'Reopened', detail: '', icon: 'ti-refresh', tone: 'text-[#2563eb]' }),
  },
  {
    id: 'status-change',
    test: (l) => l.startsWith('ticket status has been updated to '),
    build: (action) => {
      const label = action.slice('ticket status has been updated to '.length).replace(/\.\s*$/, '').trim();
      return { title: `Status → ${label}`, detail: '', ...statusVisual(label) };
    },
  },
  {

    id: 'resolved',
    test: (l) => / has been resolved by /.test(l),
    build: () => ({ title: 'Resolved', detail: '', icon: 'ti-circle-check', tone: 'text-[#16a34a]' }),
  },

  afterPrefix('Changed ticket type to ', 'Ticket type changed', 'ti-transform', 'text-[#64748b]'),
  afterPrefix('Ticket category changed to ', 'Category changed', 'ti-category', 'text-[#64748b]'),
  afterPrefix('Ticket Device has been changed to ', 'Device changed', 'ti-device-desktop', 'text-[#64748b]'),

  {
    id: 'jira',
    test: (l) => l.startsWith('jira link updated'),
    build: (action) => ({
      title: 'JIRA link updated',
      detail: insideParens(action),
      icon: 'ti-brand-jira',
      tone: 'text-[#2563eb]',
    }),
  },
  {
    id: 'note-edited',
    test: (l) => l.startsWith('note updated'),
    build: (action) => ({ title: 'Note edited', detail: insideParens(action), icon: 'ti-note', tone: 'text-[#0891b2]' }),
  },
  {
    id: 'note-added',
    test: (l) => l.startsWith('added (') && l.endsWith('as note'),
    build: (action) => ({ title: 'Note added', detail: insideParens(action), icon: 'ti-note', tone: 'text-[#0891b2]' }),
  },
  {

    id: 'reply',
    test: (l) => l.startsWith('replied'),
    build: (action) => {
      const fromCustomer = /via email\s*$/i.test(action);
      return {
        title: fromCustomer ? 'Customer replied' : 'Replied',
        detail: insideParens(action),
        icon: fromCustomer ? 'ti-mail-down' : 'ti-mail-forward',
        tone: fromCustomer ? 'text-[#0891b2]' : 'text-brand',
      };
    },
  },
];

const FALLBACK = { icon: 'ti-point', tone: 'text-[#94a3b8]' };

export function classifyAction(rawAction) {
  const action = String(rawAction ?? '').trim();
  const lower = action.toLowerCase();

  const rule = RULES.find((r) => r.test(lower));
  if (rule) return { ruleId: rule.id, ...rule.build(action) };

  return { ruleId: 'unmatched', title: action || 'Activity', detail: '', ...FALLBACK };
}

export function toHistoryEvent(row, index = 0) {
  const c = classifyAction(row?.action);
  const cleaned = c.detail ? stripMimeNoise(c.detail) : '';
  const detail = cleaned.length > MAX_DETAIL ? `${cleaned.slice(0, MAX_DETAIL).trimEnd()}…` : cleaned;

  return {
    key: row?.id ?? `${c.ruleId}-${row?.date_audit ?? ''}-${index}`,
    ruleId: c.ruleId,
    at: row?.date_audit ?? null,
    who: row?.audit_by || '',
    department: row?.department || '',
    title: c.title,
    detail: detail || null,
    icon: c.icon,
    tone: c.tone,
  };
}

export function toHistoryEvents(rows) {
  return (rows || [])
    .map(toHistoryEvent)
    .sort((a, b) => {
      const bt = a.at ? new Date(a.at).getTime() : 0;
      const at = b.at ? new Date(b.at).getTime() : 0;
      return at - bt;
    });
}
