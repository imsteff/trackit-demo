import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import ticketService from '../../../services/ticketService';
import Tooltip from '../../../components/common/Tooltip';

const JIRA_KEY = /([A-Z][A-Z0-9]+-\d+)/i;

const labelFor = (link) => {
  const m = String(link).match(JIRA_KEY);
  return m ? m[1].toUpperCase() : link.replace(/^https?:\/\//, '');
};

const initials = (name) =>
  (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

const STATUS_STYLE = {
  new: 'bg-[#e2e8f0] text-[#475569]',
  indeterminate: 'bg-[#dbeafe] text-[#1d4ed8]',
  done: 'bg-[#dcfce7] text-[#15803d]',
};

function LinkCard({ link, issue, onRemove }) {
  const href = issue?.url || (link.startsWith('http') ? link : `https://${link}`);
  const key = issue?.key || labelFor(link);

  return (
    <li className="group rounded-[8px] border border-line bg-canvas px-[10px] py-[8px]">
      <div className="flex items-center gap-[6px]">
        <i className="ti ti-brand-jira text-[13px] text-[#2563eb] shrink-0" />
        <Tooltip label={key} className="shrink-0">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] font-semibold text-[#2563eb] hover:underline shrink-0"
          >
            {key}
          </a>
        </Tooltip>
        {issue?.status && (
          <span className={`text-[10px] font-semibold px-[7px] py-[2px] rounded-full whitespace-nowrap ${STATUS_STYLE[issue.status.category] || STATUS_STYLE.new}`}>
            {issue.status.name}
          </span>
        )}

        <span className="flex-1 min-w-[6px]" />

        {issue?.priority?.iconUrl && (
          <Tooltip label={issue.priority.name} className="shrink-0">
            <img src={issue.priority.iconUrl} alt={issue.priority.name} className="w-[14px] h-[14px] shrink-0" />
          </Tooltip>
        )}
        {issue?.assignee && (
          <Tooltip label={issue.assignee.name} className="shrink-0">
            <span
              className="w-[20px] h-[20px] rounded-full bg-brand-tint text-brand border border-brand-line
                         text-[9px] font-bold flex items-center justify-center shrink-0"
            >
              {initials(issue.assignee.name)}
            </span>
          </Tooltip>
        )}
        {!issue && <i className="ti ti-external-link text-[11px] text-faint shrink-0" />}
        <Tooltip label="Remove link" className="shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
          <button
            onClick={() => onRemove(link)}
            aria-label={`Remove ${key}`}
            className="shrink-0 w-[18px] h-[18px] rounded-[5px] flex items-center justify-center
                       text-faint hover:bg-line hover:text-[#dc2626]
                       transition-[color,background-color] duration-150"
          >
            <i className="ti ti-x text-[11px]" />
          </button>
        </Tooltip>
      </div>

      {issue?.summary && (
        <p className="mt-[5px] text-[11.5px] text-ink-soft leading-snug line-clamp-2">{issue.summary}</p>
      )}
    </li>
  );
}

export default function JiraLinkPanel({ ticket, onUpdated }) {
  const [newJira, setNewJira] = useState('');
  const [saving, setSaving] = useState(false);
  const [enriched, setEnriched] = useState({});

  const links = (ticket.jira_ticket || '')
    .split(',')
    .map((l) => l.trim())
    .filter(Boolean);

  const tokens = newJira.split(',').map((l) => l.trim()).filter((l) => /[A-Za-z0-9]/.test(l));

  useEffect(() => {
    let active = true;
    if (!ticket.jira_ticket?.trim()) { setEnriched({}); return; }
    ticketService.getJiraStatus(ticket.ticket_no)
      .then((res) => {
        if (!active) return;
        const map = {};
        (res.issues || []).forEach((i) => { map[i.link] = i; });
        setEnriched(map);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [ticket.ticket_no, ticket.jira_ticket]);

  const remove = async (link) => {
    if (!window.confirm(`Remove "${labelFor(link)}"?`)) return;
    try {
      await ticketService.removeJiraLink(ticket.ticket_no, link);
      onUpdated();
    } catch (err) { console.error(err); }
  };

  const save = async () => {
    if (tokens.length === 0) return;
    setSaving(true);
    try {
      await ticketService.addJiraLink(ticket.ticket_no, tokens.join(','));
      onUpdated();
      setNewJira('');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="pt-1">
      {links.length > 0 ? (
        <ul className="flex flex-col gap-[6px] mb-[4px]">
          {links.map((l, i) => (
            <LinkCard key={`${l}-${i}`} link={l} issue={enriched[l]} onRemove={remove} />
          ))}
        </ul>
      ) : (
        <p className="text-[11.5px] text-faint mb-[4px]">No JIRA ticket linked.</p>
      )}

      {(ticket.jira_by || ticket.jira_at) && (
        <p className="text-[10px] text-faint mt-[6px]">
          {ticket.jira_by && <>Updated by <span className="font-medium text-subtle">{ticket.jira_by}</span></>}
          {ticket.jira_at && <> · {dayjs(ticket.jira_at).format('MMM D, YYYY h:mm A')}</>}
        </p>
      )}

      <div className="pt-[9px] mt-[9px] border-t border-line-soft">
          <input
            type="text"
            placeholder="Paste JIRA link(s)…"
            value={newJira}
            onChange={(e) => setNewJira(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
            className="w-full rounded-[6px] border border-line bg-canvas px-[10px] py-[7px]
                       text-[12px] text-ink placeholder:text-faint outline-none
                       transition-[border-color,background-color,box-shadow] duration-150
                       focus:bg-surface focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
          />
          <p className="text-[10px] text-faint mt-[5px] mb-[7px]">Separate multiple links with a comma.</p>
          <button
            onClick={save}
            disabled={saving || tokens.length === 0}
            className="w-full rounded-[6px] bg-brand hover:bg-brand-hover text-white
                       py-[8px] text-[12px] font-semibold
                       transition-[background-color,opacity] duration-150
                       disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving…' : 'Add link'}
          </button>
      </div>
    </div>
  );
}
