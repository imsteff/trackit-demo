import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import StatusPill from '../../../components/common/StatusPill';
import PriorityIcon from '../../../components/common/PriorityIcon';
import UserAvatar from '../../../components/common/UserAvatar';
import { useUserDirectory } from '../../../hooks/useUserDirectory';
import { ticketSubject } from '../../../utils/htmlUtils';
import Tooltip from '../../../components/common/Tooltip';
import EmptyState from '../../../components/common/EmptyState';
import { getView } from './views';
import { MenuBarsIcon, SearchIcon } from './icons';
import TicketFilters from './TicketFilters';
import GroupDialog from './GroupDialog';
import { Checkbox } from '../../../components/ui/checkbox';
import { SkeletonList } from '../../../components/common/Skeletons';

function priorityOf(t) {
  return (t?.helpdesk?.priority || '').replace(/[\[\]]/g, '').toUpperCase();
}

function TicketListRow({ ticket, selected, onSelect, avatarFor, selectMode, checked, onToggleSelect, showPriority }) {
  const p = priorityOf(ticket);
  const assignee = (ticket.assigned_to || '').trim();
  const handleClick = () => {
    if (selectMode) onToggleSelect(ticket.ticket_no);
    else onSelect(ticket.ticket_no);
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-current={!selectMode && selected ? 'true' : undefined}
      aria-pressed={selectMode ? checked : undefined}
      className={
        'relative w-full text-left px-[14px] py-[10px] border-b border-line-soft outline-none ' +
        'transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset ' +
        ((selectMode ? checked : selected) ? 'bg-brand-tint' : 'bg-surface hover:bg-canvas')
      }
    >
      <span
        aria-hidden
        className={
          'absolute left-0 top-0 bottom-0 w-[3px] bg-brand origin-left ' +
          'transition-transform duration-200 ease-out ' +
          ((selectMode ? checked : selected) ? 'scale-x-100' : 'scale-x-0')
        }
      />
      <div className="flex items-start gap-2">
        {selectMode && (
          <Checkbox
            checked={checked}
            onCheckedChange={() => onToggleSelect(ticket.ticket_no)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select ${ticket.ticket_no}`}
            className="mt-[1px]"
          />
        )}
        <span className={`flex-1 min-w-0 text-[12.5px] leading-[1.35] truncate ${selected ? 'font-semibold text-ink' : 'font-medium text-ink-soft'}`}>
          {ticketSubject(ticket)}
        </span>
        <span className="shrink-0 text-[10.5px] text-faint tabular-nums mt-[1px]">
          {ticket.created_at ? dayjs(ticket.created_at).format('MMM D') : ''}
        </span>
      </div>
      <div className="flex items-center gap-[7px] mt-[6px]">
        <span className="text-[10px] font-semibold text-faint tabular-nums truncate max-w-[92px]">
          {ticket.ticket_no}
        </span>
        <StatusPill status={ticket.ticket_status} resolutionType={ticket.resolution_type} deptStatus={ticket.dept_status} />
        <div className="ml-auto flex items-center gap-[7px] min-w-0">
          {ticket.outlet_code && (
            <Tooltip label={ticket.outlet_name || ''} className="min-w-0">
              <span className="text-[10px] text-faint truncate max-w-[80px]">
                {ticket.outlet_code}
              </span>
            </Tooltip>
          )}
          {showPriority && <PriorityIcon priority={p} />}
          {assignee && (
            <UserAvatar
              name={assignee}
              src={avatarFor?.(assignee)}
              size={22}
              title={`Assigned to ${assignee}`}
            />
          )}
        </div>
      </div>
    </button>
  );
}

export default function TicketListPane({
  activeView,
  viewLabel,
  tickets,
  loading,
  selectedId,
  onSelectTicket,
  onToggleViews,
  viewsCollapsed,
  onBackToTable,
  search,
  onSearch,
  user,
  filters,
  onFiltersChange,
  onSaveView,
  selectMode,
  onToggleSelectMode,
  selectedTickets,
  onToggleTicket,
  onClearSelection,
  groups,
  groupsLoading,
  onCreateGroup,
  onAddToGroup,
  activeGroup,
  onRemoveFromGroup,
}) {
  const view = { ...getView(activeView), label: viewLabel || getView(activeView).label };
  const [term, setTerm] = useState(search || '');
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const listRef = useRef(null);
  const { avatarFor } = useUserDirectory(user?.dept_slug);
  const showPriority = user?.dept_status !== 0;
  const selectedCount = selectedTickets?.length || 0;

  useEffect(() => { setTerm(search || ''); }, [search]);

  useEffect(() => {
    const id = setTimeout(() => { if (term !== search) onSearch(term); }, 200);
    return () => clearTimeout(id);
  }, [term]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = Array.isArray(tickets) ? tickets : [];

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const i = rows.findIndex((t) => String(t.ticket_no) === String(selectedId));
    const next = e.key === 'ArrowDown'
      ? Math.min(i + 1, rows.length - 1)
      : Math.max(i - 1, 0);
    if (rows[next]) onSelectTicket(rows[next].ticket_no);
  };

  return (
    <section
      aria-label="Ticket list"
      className="h-full w-full flex flex-col bg-surface overflow-hidden
                 rounded-tl-[14px]
                 shadow-[-8px_0_22px_-8px_rgba(15,23,42,0.13)]
                 ring-1 ring-inset ring-black/[0.04]"
      onKeyDown={onKeyDown}
    >
      <header className="flex items-center gap-[10px] px-[13px] h-[64px] shrink-0 border-b border-line">
        {onBackToTable ? (
          <Tooltip label="Back to table" placement="bottom">
            <button
              type="button"
              onClick={onBackToTable}
              aria-label="Back to table"
              className="inline-flex items-center justify-center w-[28px] h-[28px] rounded-[7px] shrink-0
                         text-subtle outline-none transition-colors duration-150
                         hover:bg-canvas hover:text-ink
                         focus-visible:ring-2 focus-visible:ring-brand"
            >
              <i className="ti ti-table text-[17px]" />
            </button>
          </Tooltip>
        ) : (
          <Tooltip label={viewsCollapsed ? 'Show ticket views' : 'Hide ticket views'} placement="bottom">
            <button
              type="button"
              onClick={onToggleViews}
              aria-label={viewsCollapsed ? 'Show ticket views' : 'Hide ticket views'}
              aria-expanded={!viewsCollapsed}
              className="inline-flex items-center justify-center w-[28px] h-[28px] rounded-[7px] shrink-0
                         text-subtle outline-none transition-colors duration-150
                         hover:bg-canvas hover:text-ink
                         focus-visible:ring-2 focus-visible:ring-brand"
            >
              <MenuBarsIcon className="w-[17px] h-[17px]" />
            </button>
          </Tooltip>
        )}

        <span className="text-[13.5px] font-bold text-ink tracking-[-0.2px] truncate">{view.label}</span>

        <div className="ml-auto flex items-center gap-[4px] shrink-0">
          <Tooltip label={selectMode ? 'Exit select mode' : 'Select tickets'} placement="bottom">
            <button
              type="button"
              onClick={onToggleSelectMode}
              aria-label={selectMode ? 'Exit select mode' : 'Select tickets'}
              aria-pressed={selectMode}
              className={
                'inline-flex items-center justify-center w-[28px] h-[28px] rounded-[7px] shrink-0 ' +
                'outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand ' +
                (selectMode ? 'bg-brand-tint text-brand' : 'text-subtle hover:bg-canvas hover:text-ink')
              }
            >
              <i className="ti ti-list-check text-[16px]" />
            </button>
          </Tooltip>
          <TicketFilters filters={filters} onChange={onFiltersChange} onSaveView={onSaveView} />
        </div>
      </header>

      <div className="px-[13px] py-[10px] shrink-0 border-b border-line-soft">
        <div className="relative">
          <SearchIcon className="absolute left-[10px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-faint" />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search tickets"
            autoComplete="off"
            className="w-full h-[32px] rounded-[7px] pl-[31px] pr-[30px] text-[12.5px] outline-none
                       bg-canvas border border-line text-ink placeholder:text-faint
                       transition-[border-color,background-color,box-shadow] duration-150
                       focus:bg-surface focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
          />
          {term && (
            <button
              type="button"
              onClick={() => { setTerm(''); onSearch(''); }}
              aria-label="Clear search"
              className="absolute right-[7px] top-1/2 -translate-y-1/2 w-[19px] h-[19px] rounded-[5px]
                         flex items-center justify-center text-faint
                         hover:text-ink hover:bg-line-soft transition-colors"
            >
              <i className="ti ti-x text-[12px]" />
            </button>
          )}
        </div>
      </div>

      <div ref={listRef} className="flex-1 scrollbar-app overflow-y-auto overscroll-contain">
        {loading && <SkeletonList rows={7} />}

        {!loading && rows.length === 0 && (
          (search || '').trim() ? (
            <EmptyState
              className="h-full"
              size={240}
              title="No data found"
              subtitle={`Nothing matched “${search.trim()}”. Try a different keyword.`}
            />
          ) : (
            <EmptyState
              className="h-full"
              size={240}
              title="No tickets here"
              subtitle={`Nothing in ${view.label} right now.`}
            />
          )
        )}

        {!loading && rows.map((t) => (
          <TicketListRow
            key={t.ticket_no}
            ticket={t}
            selected={String(t.ticket_no) === String(selectedId)}
            onSelect={onSelectTicket}
            avatarFor={avatarFor}
            selectMode={selectMode}
            checked={selectedTickets?.includes(t.ticket_no) || false}
            onToggleSelect={onToggleTicket}
            showPriority={showPriority}
          />
        ))}
      </div>

      {selectMode && (
        <footer className="shrink-0 border-t border-line bg-canvas px-[13px] py-[10px] flex items-center gap-[8px]">
          <span className="text-[12px] font-semibold text-ink tabular-nums">
            {selectedCount} selected
          </span>
          {selectedCount > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="text-[11.5px] font-medium text-subtle hover:text-ink transition-colors"
            >
              Clear
            </button>
          )}
          <div className="ml-auto flex items-center gap-[7px]">
            {activeGroup && (
              <button
                type="button"
                onClick={onRemoveFromGroup}
                disabled={selectedCount === 0}
                className="rounded-[7px] border border-line bg-surface text-ink-soft
                           px-[11px] py-[7px] text-[11.5px] font-semibold
                           transition-[border-color,color,opacity] duration-150
                           hover:border-[#dc2626] hover:text-[#dc2626]
                           disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Remove from group
              </button>
            )}
            <button
              type="button"
              onClick={() => setGroupDialogOpen(true)}
              disabled={selectedCount === 0}
              className="rounded-[7px] bg-brand hover:bg-brand-hover text-white
                         px-[12px] py-[7px] text-[11.5px] font-semibold
                         transition-[background-color,opacity] duration-150
                         disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Add to group
            </button>
          </div>
        </footer>
      )}

      <GroupDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        count={selectedCount}
        groups={groups}
        groupsLoading={groupsLoading}
        onAddToGroup={onAddToGroup}
        onCreateGroup={onCreateGroup}
      />
    </section>
  );
}
