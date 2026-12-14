import { useCallback, useState } from 'react';
import dayjs from 'dayjs';
import { useMergedTickets, useCounts } from '../../hooks/useTickets';
import { useAuth } from '../../context/AuthContext';
import { usePersistentState } from '../../hooks/usePersistentState';
import { ticketSubject } from '../../utils/htmlUtils';
import ticketService from '../../services/ticketService';
import notify from '../../lib/notify';
import Topbar from '../../components/layout/Topbar';
import ScrollArea from '../../components/common/ScrollArea';
import StatusPill from '../../components/common/StatusPill';
import Tooltip from '../../components/common/Tooltip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import MergedViewModal from './components/MergedViewModal';
import { SkeletonRows } from '../../components/common/Skeletons';

const LIMIT_OPTIONS = [10, 25, 50, 100];

const SUBJECT_MIN = 140;
const SUBJECT_MAX = 640;
const SUBJECT_DEFAULT = 300;

function buildPageRange(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const range = new Set([1, totalPages, page]);
  if (page > 1) range.add(page - 1);
  if (page < totalPages) range.add(page + 1);
  const sorted = [...range].sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

function StatCard({ label, value, colorCls, iconCls, icon }) {
  return (
    <div className="bg-surface border border-line rounded-[10px] p-[14px_16px] flex items-center justify-between">
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.6px] text-faint mb-[6px]">{label}</div>
        <div className={`text-[26px] font-bold tracking-[-1px] leading-none ${colorCls}`}>{value ?? 0}</div>
      </div>
      <div className={`w-9 h-9 rounded-[9px] flex items-center justify-center ${iconCls}`}>
        <i className={`${icon} text-[18px]`} />
      </div>
    </div>
  );
}

export default function MergedTicketsPage() {
  const { user } = useAuth();
  const isIT = user?.dept_status === 0;

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('');
  const [sortDir, setSortDir] = useState('desc');
  const [activeTicketId, setActiveTicketId] = useState(null);
  const [unmergeTarget, setUnmergeTarget] = useState(null);
  const [unmerging, setUnmerging] = useState(false);
  const [subjectW, setSubjectW] = usePersistentState('mergedSubjectW', SUBJECT_DEFAULT);

  const gridCols = `180px ${subjectW}px 140px 1fr 80px`;

  const startResize = useCallback((e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = subjectW;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    const onMove = (ev) => {
      const next = Math.min(SUBJECT_MAX, Math.max(SUBJECT_MIN, startW + (ev.clientX - startX)));
      setSubjectW(next);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [setSubjectW, subjectW]);

  const params = { search, page, limit, sortBy, sortDir };
  const { tickets, total, loading, refetch } = useMergedTickets(params);
  const { counts, refetch: refetchCounts } = useCounts();

  const confirmUnmerge = async () => {
    if (!unmergeTarget || unmerging) return;
    const id = unmergeTarget.ticket_no;
    setUnmerging(true);
    try {
      await notify.promise(ticketService.unmergeTicket(id), {
        loading: `Unmerging ${id}…`,
        success: {
          variant: 'merge',
          title: `${id} unmerged.`,
          description: `The ticket is back in the queue with a Waiting status.`,
        },
        error: (err) => ({
          title: "Couldn't unmerge the ticket.",
          description: err?.response?.data?.message || 'Please try again.',
        }),
      });
      setUnmergeTarget(null);
      refetch();
      refetchCounts();
    } catch (err) {
      console.error(err);
    } finally {
      setUnmerging(false);
    }
  };

  const totalPages = Math.ceil(total / limit);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const handleSearch = (val) => { setSearch(val); setPage(1); };
  const handleLimit = (val) => { setLimit(Number(val)); setPage(1); };
  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortIcon = (key) => {
    if (sortBy !== key) return 'ti ti-selector text-faint';
    return sortDir === 'asc' ? 'ti ti-arrow-up text-brand' : 'ti ti-arrow-down text-brand';
  };

  return (
    <>
      <Topbar />
      <ScrollArea className="flex-1 p-[20px_24px]">
        <div className="grid grid-cols-3 gap-3 mb-[18px]">
          <StatCard label="Open Tickets"     value={counts.open}      colorCls="text-brand"      iconCls="bg-brand-tint text-brand"    icon="ti ti-ticket" />
          <StatCard label="Cancelled Tickets" value={counts.cancelled}  colorCls="text-subtle"     iconCls="bg-line-soft text-subtle"    icon="ti ti-circle-x" />
          <StatCard label="Resolved Tickets"  value={counts.resolved}   colorCls="text-[#16a34a]"  iconCls="bg-[#f0fdf4] text-[#16a34a]"  icon="ti ti-circle-check" />
        </div>

        <div className="bg-surface border border-line rounded-[10px] p-[11px_16px] flex items-center gap-[10px] flex-wrap mb-3">
          <div className="relative flex-1 min-w-[200px]">
            <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-faint text-[14px]" />
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by ticket number..."
              autoComplete="off"
              className="w-full bg-canvas border border-line rounded-[6px] pl-8 pr-[32px] py-[7px] text-[12px] text-ink placeholder:text-faint outline-none focus:border-brand focus:bg-surface transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => handleSearch('')}
                aria-label="Clear search"
                className="absolute right-[8px] top-1/2 -translate-y-1/2 w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-faint hover:text-ink hover:bg-line-soft transition-colors"
              >
                <i className="ti ti-x text-[12px]" />
              </button>
            )}
          </div>
          <div className="w-px h-6 bg-line" />
          <span className="text-[12px] text-faint whitespace-nowrap">Show</span>
          <select
            value={limit}
            onChange={(e) => handleLimit(e.target.value)}
            className="bg-canvas border border-line rounded-[6px] px-3 py-[6px] text-[12px] text-subtle outline-none cursor-pointer focus:border-brand"
          >
            {LIMIT_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <span className="text-[12px] text-faint whitespace-nowrap">entries</span>
        </div>

        <div className="bg-surface border border-line rounded-[10px] overflow-hidden">
          <div className="px-[14px] py-[9px] text-[10px] font-bold uppercase tracking-[0.7px] text-white bg-brand flex items-center justify-between">
            <span>Merged Tickets</span>
            {total > 0 && <span className="text-white/70 font-semibold tracking-[0.4px]">{total} total</span>}
          </div>

          <div className="bg-canvas border-b border-line px-4 py-[10px] grid gap-x-3" style={{ gridTemplateColumns: gridCols }}>
            {[
              { label: 'Ticket #', key: 'ticket' },
              { label: 'Subject', resizable: true },
              { label: 'Status' },
              { label: 'Date Reported', key: 'date' },
              { label: 'Action' },
            ].map((h) => (
              <div
                key={h.label}
                onClick={() => h.key && handleSort(h.key)}
                className={`relative text-[11px] font-semibold text-faint uppercase tracking-[0.6px] flex items-center gap-1 ${h.key ? 'cursor-pointer select-none hover:text-subtle transition-colors' : ''}`}
              >
                {h.label}
                {h.key && <i className={`shrink-0 text-[12px] ${sortIcon(h.key)}`} />}
                {h.resizable && (
                  <Tooltip label="Drag to resize" className="absolute top-1/2 -translate-y-1/2 -right-[7px] z-10">
                    <span
                      onMouseDown={startResize}
                      className="group h-[22px] w-[11px] flex items-center justify-center cursor-col-resize"
                    >
                      <span className="w-px h-full bg-line group-hover:bg-brand transition-colors" />
                    </span>
                  </Tooltip>
                )}
              </div>
            ))}
          </div>

          <div className="overflow-y-auto max-h-[60vh] scrollbar-app">
          {loading ? (
            <SkeletonRows rows={8} />
          ) : tickets.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-faint">No merged tickets found.</div>
          ) : (
            tickets.map((t) => (
              <div
                key={t.ticket_id}
                className="grid gap-x-3 px-4 py-[11px] border-b border-line-soft items-center hover:bg-canvas transition-colors last:border-b-0"
                style={{ gridTemplateColumns: gridCols }}
              >
                <div
                  className="text-[12px] font-bold text-brand font-mono tracking-[0.2px] cursor-pointer hover:underline"
                  onClick={() => setActiveTicketId(t.ticket_no)}
                >
                  {t.ticket_no}
                </div>
                <Tooltip label={ticketSubject(t) || ''} className="w-full min-w-0">
                  <div className="w-full text-[12px] text-ink-soft truncate pr-2">
                    {ticketSubject(t) || <span className="text-faint">—</span>}
                  </div>
                </Tooltip>
                <div><StatusPill status={t.ticket_status} /></div>
                <div className="text-[11px] text-subtle leading-[1.5]">
                  {t.created_at ? (
                    <>{dayjs(t.created_at).format('MMM D, YYYY')}<br />{dayjs(t.created_at).format('hh:mm A')}</>
                  ) : '—'}
                </div>
                <div className="flex items-center gap-[6px]">
                  <Tooltip label="View ticket">
                    <button
                      onClick={() => setActiveTicketId(t.ticket_no)}
                      className="w-7 h-7 rounded-[6px] bg-canvas border border-line flex items-center justify-center text-faint text-[14px] hover:border-brand hover:text-brand hover:bg-brand-tint transition-all"
                    >
                      <i className="ti ti-eye" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Unmerge ticket">
                    <button
                      onClick={() => setUnmergeTarget(t)}
                      className="w-7 h-7 rounded-[6px] bg-canvas border border-line flex items-center justify-center text-faint text-[14px] hover:border-[#dc2626] hover:text-[#dc2626] transition-all"
                    >
                      <i className="ti ti-arrow-back-up" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            ))
          )}
          </div>

          {total > 0 && (
            <div className="flex items-center justify-between px-4 py-[10px] border-t border-line-soft bg-canvas flex-wrap gap-2">
              <span className="text-[12px] text-faint">
                Showing <b className="text-ink-soft">{start}–{end}</b> of <b className="text-ink-soft">{total}</b> entries
              </span>
              {totalPages > 1 && (
                <div className="flex gap-1">
                  <button
                    onClick={() => setPage(p => p - 1)}
                    disabled={page === 1}
                    className="w-7 h-7 rounded-[6px] bg-surface border border-line text-subtle text-[12px] flex items-center justify-center hover:border-faint hover:text-ink-soft disabled:opacity-40"
                  >
                    <i className="ti ti-chevron-left text-[13px]" />
                  </button>
                  {buildPageRange(page, totalPages).map((p, i) =>
                    p === '…' ? (
                      <span key={`e${i}`} className="w-7 h-7 flex items-center justify-center text-[12px] text-faint">…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-7 h-7 rounded-[6px] border text-[12px] flex items-center justify-center font-medium transition-colors ${p === page ? 'bg-brand border-brand text-white font-bold' : 'bg-surface border-line text-subtle hover:border-faint hover:text-ink-soft'}`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page === totalPages}
                    className="w-7 h-7 rounded-[6px] bg-surface border border-line text-subtle text-[12px] flex items-center justify-center hover:border-faint hover:text-ink-soft disabled:opacity-40"
                  >
                    <i className="ti ti-chevron-right text-[13px]" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {activeTicketId && (
        <MergedViewModal
          ticketId={activeTicketId}
          isIT={isIT}
          onClose={() => setActiveTicketId(null)}
        />
      )}

      <ConfirmDialog
        open={!!unmergeTarget}
        onOpenChange={(open) => { if (!open) setUnmergeTarget(null); }}
        title={unmergeTarget ? `Unmerge ${unmergeTarget.ticket_no}?` : ''}
        description={
          unmergeTarget
            ? `It will be detached from ${unmergeTarget.merged_to || 'its parent ticket'} and returned to the ticket queue with a Waiting status.`
            : ''
        }
        icon="ti-arrow-back-up"
        confirmLabel="Unmerge ticket"
        busyLabel="Unmerging…"
        busy={unmerging}
        onConfirm={confirmUnmerge}
      />
    </>
  );
}
