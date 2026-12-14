import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import PriorityBadge from '../common/PriorityBadge';
import StatusPill from '../common/StatusPill';
import Tooltip from '../common/Tooltip';
import ticketService from '../../services/ticketService';
import ResolveSheet from '../../pages/TicketDetail/components/ResolveSheet';
import { SkeletonMenu } from '../common/Skeletons';
import { ticketSubject } from '../../utils/htmlUtils';
import { CROSS_DEPT, assignSuccessToast, assignErrorToast } from '../../utils/assign';
import notify from '../../lib/notify';
import { hasHelpdeskForm } from '../../utils/ticketShape';

const PRIORITY_OPTIONS = ['P1', 'P2', 'P3'];

function CategoryCell({ ticket, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);
  const pos = useDropdownPos(open, ref);

  useClickOutside(ref, () => setOpen(false));

  useEffect(() => {
    ticketService.getCategories().then(setCategories).catch(console.error);
  }, []);

  const openDropdown = () => setOpen(true);

  const handleSelect = async (catId) => {
    if (catId === ticket.cat_id) { setOpen(false); return; }
    setSaving(true);
    try {
      await ticketService.updateCategory(ticket.ticket_no, catId);
      onUpdated();
    } catch (err) { notify.error("Couldn't update the category.", { description: err?.response?.data?.message || 'Please try again.' }); }
    finally { setSaving(false); setOpen(false); }
  };

  const current = categories.find(c => c.cat_id === ticket.cat_id);
  const label = current?.cat_name || (ticket.cat_id ? `Cat ${ticket.cat_id}` : 'Uncategorized');

  return (
    <div>
      <button
        ref={ref}
        onClick={openDropdown}
        disabled={saving}
        className="flex items-center gap-1 w-full text-left cursor-pointer group disabled:opacity-60"
      >
        <span className="text-[12px] text-subtle truncate">{label}</span>
        <i className="ti ti-chevron-down text-[10px] text-faint group-hover:text-brand transition-colors shrink-0" />
      </button>

      {open && createPortal(
        <div
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
          className="bg-surface border border-line rounded-[8px] shadow-lg overflow-hidden min-w-[170px] max-h-[240px] overflow-y-auto scrollbar-app"
        >
          {categories.length === 0 ? (
            <SkeletonMenu rows={5} />
          ) : (
            <>
              <button
                onMouseDown={(e) => { e.preventDefault(); handleSelect(0); }}
                className={`w-full flex items-center gap-2 px-3 py-[7px] text-[12px] hover:bg-canvas transition-colors ${!ticket.cat_id ? 'bg-brand-tint text-brand font-medium' : 'text-ink-soft'}`}
              >
                Uncategorized
                {!ticket.cat_id && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
              </button>
              {categories.map(c => (
                <button
                  key={c.cat_id}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(c.cat_id); }}
                  className={`w-full flex items-center gap-2 px-3 py-[7px] text-[12px] hover:bg-canvas transition-colors ${ticket.cat_id === c.cat_id ? 'bg-brand-tint text-brand font-medium' : 'text-ink-soft'}`}
                >
                  {c.cat_name}
                  {ticket.cat_id === c.cat_id && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
                </button>
              ))}
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

const ROW_STYLE = { gridTemplateColumns: 'var(--col-template)' };

function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => { if (ref.current && !ref.current.contains(e.target)) handler(); };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}

function useDropdownPos(open, triggerRef) {
  const [pos, setPos] = useState({ top: 0, left: 0 });
  useEffect(() => {
    if (open && triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.left });
    }
  }, [open]);
  return pos;
}

function PriorityCell({ ticket, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);
  const pos = useDropdownPos(open, ref);
  const priority = (ticket.helpdesk?.priority || 'P3').replace(/[\[\]]/g, '');

  useClickOutside(ref, () => setOpen(false));

  const handleSelect = async (p) => {
    if (p === priority) { setOpen(false); return; }
    setSaving(true);
    try {
      await ticketService.updatePriority(ticket.ticket_no, p);
      onUpdated();
    } catch (err) { notify.error("Couldn't update the priority.", { description: err?.response?.data?.message || 'Please try again.' }); }
    finally { setSaving(false); setOpen(false); }
  };

  return (
    <div className="relative inline-block">
      <Tooltip label="Change priority">
        <button
          ref={ref}
          onClick={() => setOpen(o => !o)}
          disabled={saving}
          className="flex items-center gap-1 group disabled:opacity-60"
        >
          <PriorityBadge priority={priority} />
          <i className="ti ti-chevron-down text-[10px] text-faint group-hover:text-brand transition-colors" />
        </button>
      </Tooltip>
      {open && createPortal(
        <div
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
          className="bg-surface border border-line rounded-[8px] shadow-lg overflow-hidden min-w-[80px]"
        >
          {PRIORITY_OPTIONS.map(p => (
            <button
              key={p}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(p); }}
              className={`w-full flex items-center gap-2 px-3 py-[7px] text-[12px] font-medium hover:bg-canvas transition-colors ${p === priority ? 'bg-brand-tint text-brand' : 'text-ink-soft'}`}
            >
              <PriorityBadge priority={p} />
              {p === priority && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}

function AssigneeCell({ ticket, deptSlug, deptStatus, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);
  const pos = useDropdownPos(open, ref);

  useClickOutside(ref, () => setOpen(false));

  const openDropdown = async () => {
    setOpen(true);
    if (users.length > 0) return;
    setLoadingUsers(true);
    try {
      const list = await ticketService.getUsers(deptSlug);
      setUsers(list);
    } catch (err) { notify.error("Couldn't load the support list.", { description: err?.response?.data?.message || 'Please try again.' }); }
    finally { setLoadingUsers(false); }
  };

  const crossDept = CROSS_DEPT[deptStatus] || [];

  const handleSelect = async (value) => {
    const dept = crossDept.find((d) => d.value === value);
    const picked = users.find((u) => u.value === value)?.label || value;
    // for a double click: the menu stays up while saving, so the second press cannot reach a row behind it
    setOpen(false);
    setSaving(true);
    try {
      const res = await ticketService.assignTicket(ticket.ticket_no, value);
      const toast = assignSuccessToast({
        ticketId: ticket.ticket_no,
        dept: dept?.label,
        assignee: value ? picked : '',
        notified: res?.notified,
      });
      notify[toast.variant](toast.title, { description: toast.description });
      onUpdated();
    } catch (err) {
      const toast = assignErrorToast(dept?.label, err);
      notify.error(toast.title, { description: toast.description });
    }
    finally { setSaving(false); }
  };

  const name = ticket.assigned_to;
  const initials = name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : null;


  return (
    <div>
      <button
        ref={ref}
        onClick={openDropdown}
        disabled={saving}
        className="flex items-center gap-[7px] w-full text-left cursor-pointer group disabled:opacity-60"
      >
        {name ? (
          <>
            <div className="w-[22px] h-[22px] rounded-full bg-brand-tint border-[1.5px] border-brand-line flex items-center justify-center text-[9px] font-bold text-brand shrink-0">
              {initials}
            </div>
            <span className="text-[12px] text-subtle truncate">{name}</span>
          </>
        ) : (
          <>
            <div className="w-[22px] h-[22px] rounded-full bg-line-soft flex items-center justify-center shrink-0">
              <i className="ti ti-user text-faint" style={{ fontSize: 10 }} />
            </div>
            <span className="text-[12px] text-subtle">Unassigned</span>
          </>
        )}
        <i className="ti ti-chevron-down text-[10px] text-faint group-hover:text-brand transition-colors shrink-0" />
      </button>

      {(open || saving) && createPortal(
        <div
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
          className="bg-surface border border-line rounded-[8px] shadow-lg overflow-hidden min-w-[190px] max-h-[240px] overflow-y-auto scrollbar-app"
        >
          {saving ? (
            <div className="px-3 py-[9px] text-[12px] text-subtle">Saving…</div>
          ) : loadingUsers ? (
            <SkeletonMenu rows={5} />
          ) : (
            <>
              <button
                onMouseDown={(e) => { e.preventDefault(); handleSelect(''); }}
                className={`w-full flex items-center gap-2 px-3 py-[7px] text-[12px] hover:bg-canvas transition-colors ${!name ? 'bg-brand-tint text-brand font-medium' : 'text-ink-soft'}`}
              >
                <div className="w-5 h-5 rounded-full bg-line-soft flex items-center justify-center shrink-0">
                  <i className="ti ti-user text-faint" style={{ fontSize: 9 }} />
                </div>
                Unassigned
                {!name && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
              </button>

              {users.map(u => (
                <button
                  key={u.value}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(u.value); }}
                  className={`w-full flex items-center gap-2 px-3 py-[7px] text-[12px] hover:bg-canvas transition-colors ${ticket.assigned_to === u.value ? 'bg-brand-tint text-brand font-medium' : 'text-ink-soft'}`}
                >
                  <div className="w-5 h-5 rounded-full bg-brand-tint border border-brand-line flex items-center justify-center text-[8px] font-bold text-brand shrink-0">
                    {u.label.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                  {u.label}
                  {ticket.assigned_to === u.value && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
                </button>
              ))}

              {crossDept.length > 0 && (
                <>
                  <div className="mx-3 my-1 border-t border-line-soft" />
                  <div className="px-3 py-1 text-[10px] font-semibold text-faint uppercase tracking-[0.5px]">Transfer to Dept</div>
                  {crossDept.map(d => (
                    <button
                      key={d.value}
                      onMouseDown={(e) => { e.preventDefault(); handleSelect(d.value); }}
                      className="w-full flex items-center gap-2 px-3 py-[7px] text-[12px] text-ink-soft hover:bg-canvas transition-colors"
                    >
                      <div className="w-5 h-5 rounded-full bg-[#eff6ff] border border-[#bfdbfe] flex items-center justify-center shrink-0">
                        <i className="ti ti-building text-blue-500" style={{ fontSize: 9 }} />
                      </div>
                      {d.label}
                    </button>
                  ))}
                </>
              )}
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

export default function TicketRow({ ticket, isIT, onUpdated }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [resolveOpen, setResolveOpen] = useState(false);

  const subject = ticketSubject(ticket);

  const resolveTicket = { ...ticket, dept_status: isIT ? 0 : (ticket.dept_status ?? 1) };

  const actionCell = (
    <div className="flex gap-[5px]">
      {ticket.ticket_status !== 6 && ticket.ticket_status !== 5 && (
        <Tooltip label="Resolve ticket">
          <button
            onClick={() => setResolveOpen(true)}
            className="w-7 h-7 rounded-[6px] bg-brand-tint border border-brand-line flex items-center justify-center text-brand text-[14px] hover:bg-brand hover:border-brand hover:text-white transition-all disabled:opacity-50"
          >
            <i className="ti ti-circle-check" />
          </button>
        </Tooltip>
      )}
      <ResolveSheet
        open={resolveOpen}
        onOpenChange={setResolveOpen}
        ticket={resolveTicket}
        user={user}
        onResolved={onUpdated}
      />
      <Tooltip label="View ticket">
        <button
          onClick={() => navigate(`/tickets/${ticket.ticket_no}`)}
          className="w-7 h-7 rounded-[6px] bg-canvas border border-line flex items-center justify-center text-faint text-[14px] hover:border-brand hover:text-brand hover:bg-brand-tint transition-all"
        >
          <i className="ti ti-eye" />
        </button>
      </Tooltip>
    </div>
  );

  const ticketCell = (
    <div
      className="text-[12px] font-bold text-brand font-mono tracking-[0.2px] cursor-pointer hover:underline"
      onClick={() => navigate(`/tickets/${ticket.ticket_no}`)}
    >
      {ticket.ticket_no}
    </div>
  );

  const assigneeCell = (
    <AssigneeCell
      ticket={ticket}
      deptSlug={user?.dept_slug}
      deptStatus={user?.dept_status}
      onUpdated={onUpdated}
    />
  );

  const statusCell = (
    <div className="flex flex-col items-start gap-[4px]">
      <StatusPill status={ticket.ticket_status} resolutionType={ticket.resolution_type} deptStatus={ticket.dept_status} />
    </div>
  );

  const dateReportedCell = (
    <div className="text-[11px] text-subtle leading-[1.5]">
      {ticket.created_at ? (
        <>{dayjs(ticket.created_at).format('MMM D, YYYY')}<br />{dayjs(ticket.created_at).format('hh:mm A')}</>
      ) : '—'}
    </div>
  );

  if (isIT) {
    const updatedAt = ticket.modified_at || ticket.created_at;
    return (
      <div className="grid gap-x-3 px-4 py-[11px] border-b border-line-soft items-center hover:bg-canvas transition-colors last:border-b-0" style={ROW_STYLE}>
        {ticketCell}

        {hasHelpdeskForm(ticket)
          ? <div className="text-[12px] text-subtle">—</div>
          : <CategoryCell ticket={ticket} onUpdated={onUpdated} />}

        <div className="pr-4 cursor-pointer" onClick={() => navigate(`/tickets/${ticket.ticket_no}`)}>
          <div className="text-[13px] font-medium text-ink truncate">{ticket.outlet_name || ticket.outlet_code || '—'}</div>
          {ticket.outlet_code && <div className="text-[11px] text-faint mt-[2px]">{ticket.outlet_code}</div>}
        </div>

        {assigneeCell}
        {statusCell}
        {dateReportedCell}

        <div className="text-[11px] text-subtle leading-[1.5]">
          {updatedAt ? (
            <>{dayjs(updatedAt).format('MMM D, YYYY')}<br />{dayjs(updatedAt).format('hh:mm A')}</>
          ) : '—'}
        </div>

        {actionCell}
      </div>
    );
  }

  return (
    <div className="grid gap-x-3 px-4 py-[11px] border-b border-line-soft items-center hover:bg-canvas transition-colors last:border-b-0" style={ROW_STYLE}>
      {ticketCell}

      <div className="pr-4 cursor-pointer" onClick={() => navigate(`/tickets/${ticket.ticket_no}`)}>
        <div className="text-[13px] font-medium text-ink truncate">{subject}</div>
        {ticket.modified_at && (
          <div className="text-[11px] text-faint mt-[2px]">
            Updated {dayjs(ticket.modified_at).format('MMM D, YYYY')}
          </div>
        )}
      </div>

      <div><PriorityCell ticket={ticket} onUpdated={onUpdated} /></div>
      {assigneeCell}
      {statusCell}
      {dateReportedCell}
      {actionCell}
    </div>
  );
}
