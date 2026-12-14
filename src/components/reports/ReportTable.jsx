import { Link } from 'react-router-dom';
import StatusPill from '../common/StatusPill';
import PriorityBadge from '../common/PriorityBadge';
import Pagination from '../common/Pagination';
import FilterSelect from '../common/FilterSelect';
import Tooltip from '../common/Tooltip';
import { SkeletonTableRows } from '../common/Skeletons';
import { ticketSubject } from '../../utils/htmlUtils';
import { formatDateTime } from '../../utils/formatDate';
import { resolutionTime } from '../../utils/formatDuration';

const buildHeaders = (showOutlet, showSubject, showPriority) => [
  'Ticket', ...(showOutlet ? ['Outlet'] : []), ...(showSubject ? ['Subject'] : []),
  ...(showPriority ? ['Priority'] : []), 'Status',
  'Date Reported', 'Last Update', 'Closed By', 'Resolved By', 'Date Resolved', 'Resolution Time',
];

const PAGE_SIZES = [10, 20, 50, 100].map((n) => ({ value: String(n), label: String(n) }));

const subjectOf = (t) => ticketSubject(t);
const dateOr = (d) => (d ? formatDateTime(d) : '—');

const thCls = 'text-left font-semibold text-subtle text-[11px] uppercase tracking-wide px-3 py-[10px] whitespace-nowrap sticky top-0 z-10 bg-canvas border-b border-line';
const tdCls = 'px-3 py-[10px] text-[13px] text-ink-soft whitespace-nowrap';

export default function ReportTable({ tickets, total, page, limit, loading, onPageChange, onLimitChange, showOutlet = false, showSubject = true, showPriority = true }) {
  const HEADERS = buildHeaders(showOutlet, showSubject, showPriority);
  return (
    <div className="bg-surface border border-line rounded-[10px] overflow-hidden">
      <div className="px-[14px] py-[9px] text-[10px] font-bold uppercase tracking-[0.7px] text-white bg-brand flex items-center justify-between">
        <span>Report Results</span>
        {total > 0 && <span className="text-white/70 font-semibold tracking-[0.4px]">{total} total</span>}
      </div>
      <div className="overflow-auto max-h-[600px] scrollbar-app">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-canvas">
              {HEADERS.map((h) => <th key={h} className={thCls}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonTableRows rows={limit > 12 ? 12 : limit} cols={HEADERS.length} />
            ) : tickets.length === 0 ? (
              <tr><td colSpan={HEADERS.length} className="text-center py-10 text-faint text-[13px]">No tickets found</td></tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.ticket_id} className="border-b border-line-soft hover:bg-canvas">
                  <td className={tdCls}>
                    <Link to={`/tickets/${t.ticket_no}`} className="text-brand font-medium hover:underline">{t.ticket_no}</Link>
                  </td>
                  {showOutlet && <td className={tdCls}>{t.outlet_name || '—'}</td>}
                  {showSubject && (
                    <td className={`${tdCls} max-w-[240px]`}>
                      <Tooltip label={subjectOf(t)} className="max-w-full min-w-0">
                        <span className="truncate">{subjectOf(t)}</span>
                      </Tooltip>
                    </td>
                  )}
                  {showPriority && <td className={tdCls}><PriorityBadge priority={t.helpdesk?.priority} /></td>}
                  <td className={tdCls}><StatusPill status={t.ticket_status} /></td>
                  <td className={tdCls}>{dateOr(t.created_at)}</td>
                  <td className={tdCls}>{dateOr(t.modified_at)}</td>
                  <td className={tdCls}>{t.modified_by || '—'}</td>
                  <td className={tdCls}>{t.resolved_by || '—'}</td>
                  <td className={tdCls}>{dateOr(t.resolved_date)}</td>
                  <td className={tdCls}>{resolutionTime(t.created_at, t.resolved_date || t.modified_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="px-3 py-2 border-t border-line flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-faint whitespace-nowrap">{total} ticket{total === 1 ? '' : 's'}</span>
          {onLimitChange && (
            <div className="flex items-center gap-[6px]">
              <span className="text-[11px] text-faint">Rows</span>
              <FilterSelect className="w-[76px]" value={String(limit)} onChange={(v) => onLimitChange(Number(v))} options={PAGE_SIZES} />
            </div>
          )}
        </div>
        <Pagination page={page} total={total} limit={limit} onChange={onPageChange} />
      </div>
    </div>
  );
}
