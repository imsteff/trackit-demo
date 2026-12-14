import { useState } from 'react';
import dayjs from 'dayjs';
import StatusDropdown from '../../../components/common/StatusDropdown';
import SlaBadge from '../../../components/common/SlaBadge';
import InfoHint from '../../../components/common/InfoHint';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import ticketService from '../../../services/ticketService';
import { CROSS_DEPT, assignSuccessToast, assignErrorToast } from '../../../utils/assign';
import MergePanel from './MergePanel';
import JiraLinkPanel from './JiraLinkPanel';
import HistoryTimeline from './HistoryTimeline';
import { useTicketActivity } from '../../../hooks/useTicketActivity';
import TimeAnalysis from './TimeAnalysis';
import EmailGallery from './EmailGallery';
import ResolveSheet from './ResolveSheet';
import StatusReasonDialog from './StatusReasonDialog';
import { extractDetailField } from '../../../utils/htmlUtils';
import { SkeletonMenu } from '../../../components/common/Skeletons';
import notify from '../../../lib/notify';

const STATUS_OPTIONS = [
  { value: 1, label: 'Waiting' },
  { value: 3, label: 'In Progress' },
  { value: 4, label: 'On Hold' },
  { value: 5, label: 'Cancelled' },
  { value: 6, label: 'Resolved' },
  { value: 10, label: 'Escalated' },
];
const IT_STATUS_OPTIONS = [...STATUS_OPTIONS, { value: 8, label: 'For Verification' }];
const PRIORITY_OPTIONS = ['P1', 'P2', 'P3'];
const RESOLUTION_TYPE_OPTIONS = [{ value: '0', label: 'SDA' }, { value: '1', label: 'On-site' }];
const RESOLUTION_TYPE = { 0: 'SDA', 1: 'On-Site' };

function TechnicianSelect({ ticketId, assigned, deptSlug, deptStatus, onUpdated, onTransferred }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadUsers = async (isOpen) => {
    if (!isOpen || users.length > 0) return;
    setLoading(true);
    try { const list = await ticketService.getUsers(deptSlug); setUsers(list); }
    catch { notify.error("Couldn't load the support list.", { description: 'Please try again.' }); }
    finally { setLoading(false); }
  };

  const crossDept = CROSS_DEPT[deptStatus] || [];

  const handleSelect = async (value) => {
    const dept = crossDept.find((d) => d.value === value);
    const picked = users.find((u) => u.value === value)?.label || value;
    const success = (res) => assignSuccessToast({
      ticketId,
      dept: dept?.label,
      assignee: value ? picked : '',
      notified: res?.notified,
    });
    setSaving(true);
    try {
      await notify.promise(ticketService.assignTicket(ticketId, value), {
        loading: dept ? `Transferring to ${dept.label}…` : 'Updating assignee…',
        success,
        error: (err) => assignErrorToast(dept?.label, err),
      });
      if (dept) (onTransferred || onUpdated)();
      else onUpdated();
    } catch { /* the toast already reported it */ }
    finally { setSaving(false); }
  };

  return (
    <DropdownMenu onOpenChange={loadUsers}>
      <DropdownMenuTrigger
        disabled={saving}
        className="w-full bg-canvas border border-line rounded-[7px] px-[10px] py-[7px] text-[12px] text-ink flex items-center gap-1 hover:border-brand data-[state=open]:border-brand transition-colors disabled:opacity-60 outline-none"
      >
        <span className="flex-1 truncate text-left">{saving ? 'Saving…' : (assigned || 'Unassigned')}</span>
        <i className="ti ti-chevron-down text-[10px] text-faint shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)]">
        {loading ? (
          <SkeletonMenu rows={5} />
        ) : (
          <>
            <DropdownMenuItem active={!assigned} onSelect={() => handleSelect('')}>
              <i className="ti ti-user text-faint text-[11px]" />
              Unassigned
              {!assigned && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
            </DropdownMenuItem>
            {users.map(u => (
              <DropdownMenuItem key={u.value} active={assigned === u.value} onSelect={() => handleSelect(u.value)}>
                <div className="w-4 h-4 rounded-full bg-brand-tint border border-brand-line flex items-center justify-center text-[7px] font-bold text-brand shrink-0">
                  {u.label.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                </div>
                {u.label}
                {assigned === u.value && <i className="ti ti-check text-brand text-[11px] ml-auto" />}
              </DropdownMenuItem>
            ))}
            {crossDept.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Transfer to Dept</DropdownMenuLabel>
                {crossDept.map(d => (
                  <DropdownMenuItem key={d.value} onSelect={() => handleSelect(d.value)}>
                    <div className="w-4 h-4 rounded-full bg-brand-tint border border-brand-line flex items-center justify-center shrink-0">
                      <i className="ti ti-building text-brand text-[9px]" />
                    </div>
                    {d.label}
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Field({ label, action, children }) {
  return (
    <div className="px-[14px] py-[10px] border-b border-line-soft">
      <div className="flex items-center justify-between gap-[8px] mb-[6px]">
        <div className="text-[10px] font-semibold text-faint uppercase tracking-[0.6px]">{label}</div>
        {action}
      </div>
      {children}
    </div>
  );
}

function SlaMeta({ sla }) {
  if (!sla) return null;
  const dueLabel = sla.resolved ? 'Target' : 'Due';
  const unit = sla.targetDays === 1 ? 'day' : 'days';
  return (
    <div className="flex items-center gap-[6px]">
      <SlaBadge sla={sla} />
      <InfoHint>
        <span className="block font-semibold mb-[3px]">SLA Â· Priority {sla.priority}</span>
        <span className="block text-white/75">Target: {sla.targetDays} working {unit}</span>
        <span className="block text-white/75">{dueLabel}: {dayjs(sla.dueAt).format('MMM D, YYYY hh:mm A')}</span>
      </InfoHint>
    </div>
  );
}

function ReadValue({ children, className = '' }) {
  return <div className={`text-[12px] text-ink-soft ${className}`}>{children || 'Not set'}</div>;
}

export default function MetaRail({ ticket, user, priority, onUpdated, onTransferred }) {

  const activityKey = [ticket?.ticket_status, ticket?.assigned_to, ticket?.modified_at, ticket?.cat_id, ticket?.chats?.length ?? 0].join('|');
  const activity = useTicketActivity(ticket?.ticket_no, activityKey);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [priorityUpdating, setPriorityUpdating] = useState(false);
  const [typeUpdating, setTypeUpdating] = useState(false);

  const isIT = ticket.dept_status === 0;
  const statusOptions = isIT ? IT_STATUS_OPTIONS : STATUS_OPTIONS;
  const [resolveOpen, setResolveOpen] = useState(false);
  const [reasonStatus, setReasonStatus] = useState(null);

  const applyStatus = async (newStatus, remarks) => {
    const label = statusOptions.find((o) => o.value === newStatus)?.label || 'updated';
    setStatusUpdating(true);
    try {
      await notify.promise(ticketService.updateStatus(ticket.ticket_no, newStatus, remarks), {
        loading: 'Updating status…',
        success: { title: `Status updated to "${label}".`, description: `${ticket.ticket_no} is now ${label}.` },
        error: { title: "Couldn't update the status.", description: 'Your change was not saved. Please try again.' },
      });
      onUpdated();
      return true;
    } catch (err) { console.error(err); return false; }
    finally { setStatusUpdating(false); }
  };

  const handleStatusChange = (value) => {
    const newStatus = parseInt(value);
    if (!newStatus || newStatus === ticket.ticket_status) return;
    if (newStatus === 6) { setResolveOpen(true); return; }
    if (newStatus === 4 || newStatus === 5) { setReasonStatus(newStatus); return; }
    applyStatus(newStatus);
  };

  const handleReasonConfirm = async (reason) => {
    const ok = await applyStatus(reasonStatus, reason);
    if (ok) setReasonStatus(null);
  };

  const handlePriorityChange = async (p) => {
    if (!p || p === priority) return;
    setPriorityUpdating(true);
    try {
      await notify.promise(ticketService.updatePriority(ticket.ticket_no, p), {
        loading: 'Updating priority…',
        success: { title: `Priority set to ${p}.`, description: `${ticket.ticket_no} updated.` },
        error: { title: "Couldn't update the priority.", description: 'Your change was not saved. Please try again.' },
      });
      onUpdated();
    } catch (err) { console.error(err); }
    finally { setPriorityUpdating(false); }
  };

  const handleTypeChange = async (value) => {
    const next = parseInt(value);
    if (next === ticket.resolution_type) return;
    const label = RESOLUTION_TYPE_OPTIONS.find((o) => o.value === value)?.label || 'updated';
    setTypeUpdating(true);
    try {
      await notify.promise(ticketService.updateType(ticket.ticket_no, next), {
        loading: 'Updating type…',
        success: { title: `Type set to ${label}.`, description: `${ticket.ticket_no} updated.` },
        error: { title: "Couldn't update the type.", description: 'Your change was not saved. Please try again.' },
      });
      onUpdated();
    } catch (err) { console.error(err); }
    finally { setTypeUpdating(false); }
  };

  const outlet = ticket.outlet_name
    ? `${ticket.outlet_name}${ticket.outlet_code ? ` (${ticket.outlet_code})` : ''}`
    : (ticket.outlet_code || '');
  const resType = RESOLUTION_TYPE[ticket.resolution_type];
  const replacements = Array.isArray(ticket.replacements) ? ticket.replacements : [];
  const replaced = ticket.device_replacement === 1 || replacements.length > 0;
  const reporter = ticket.helpdesk?.created_by || extractDetailField(ticket.details, 'Reported By');
  const categoryLabel = ticket.category?.cat_name || (ticket.cat_id ? `#${ticket.cat_id}` : '');
  const isResolved = ticket.ticket_status === 6;
  const reasonLabel = ticket.remarks && ticket.ticket_status === 4
    ? 'On Hold Reason'
    : ticket.remarks && ticket.ticket_status === 5 ? 'Cancellation Reason' : '';
  const showResolution = isResolved;
  const isITUser = user?.dept_status === 0;
  const showTypeSelect = isITUser && isIT && (ticket.ticket_status === 3 || ticket.ticket_status === 10);

  return (
    <aside className="w-[340px] min-w-[340px] bg-surface border-l border-line flex flex-col overflow-hidden">
      <div className="px-[16px] h-[64px] flex items-center justify-between gap-[10px] border-b border-line">
        <StatusDropdown
          status={ticket.ticket_status}
          options={statusOptions}
          onChange={handleStatusChange}
          disabled={statusUpdating}
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-app">
        {showTypeSelect && (
          <Field label="Type">
            <Select value={String(ticket.resolution_type ?? 0)} onValueChange={handleTypeChange} disabled={typeUpdating}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {RESOLUTION_TYPE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}

        {!isIT && (
          <Field label="Priority" action={<SlaMeta sla={ticket.sla} />}>
            <Select value={priority} onValueChange={handlePriorityChange} disabled={priorityUpdating}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}

        <Field label="Assigned To">
          <TechnicianSelect
            ticketId={ticket.ticket_no}
            assigned={ticket.assigned_to}
            deptSlug={user?.dept_slug}
            deptStatus={ticket.dept_status}
            onUpdated={onUpdated}
            onTransferred={onTransferred}
          />
        </Field>

        <Field label="Reporter"><ReadValue>{reporter}</ReadValue></Field>
        {isIT && <Field label="Outlet"><ReadValue>{outlet}</ReadValue></Field>}
        {isIT && <Field label="Category"><ReadValue>{categoryLabel}</ReadValue></Field>}
        {reasonLabel && <Field label={reasonLabel}><ReadValue>{ticket.remarks}</ReadValue></Field>}

        <Accordion type="multiple" defaultValue={['resolution']}>
          {showResolution && (
            <AccordionItem value="resolution">
              <AccordionTrigger>Resolution</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-[8px] pt-1">
                  {isIT && resType && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Type</span><ReadValue>{resType}</ReadValue></div>}
                  {isIT && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Device Replacement</span><ReadValue>{replaced ? 'Yes' : 'No'}</ReadValue></div>}
                  {isIT && replacements.length > 0 && (
                    <div>
                      <span className="text-[10px] text-faint uppercase tracking-[0.5px]">Replaced Devices</span>
                      <div className="flex flex-col gap-[4px] mt-[4px]">
                        {replacements.map((d) => (
                          <div key={d.id} className="flex items-center justify-between gap-[8px] rounded-[6px] border border-line bg-canvas px-[9px] py-[6px]">
                            <span className="text-[12px] text-ink-soft truncate">{d.name || 'Unnamed'}</span>
                            <span className="text-[11px] font-semibold text-subtle tabular-nums shrink-0">x{d.qty}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {ticket.root_cause && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Root Cause</span><ReadValue className="whitespace-pre-wrap break-words">{ticket.root_cause}</ReadValue></div>}
                  {ticket.remarks && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Resolution</span><ReadValue className="whitespace-pre-wrap break-words">{ticket.remarks}</ReadValue></div>}
                  {ticket.resolved_by && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Completed By</span><ReadValue>{ticket.resolved_by}</ReadValue></div>}
                  {isIT && ticket.modified_by && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Closed By</span><ReadValue>{ticket.modified_by}</ReadValue></div>}
                  {ticket.resolved_date && <div><span className="text-[10px] text-faint uppercase tracking-[0.5px]">Date Resolved</span><ReadValue>{dayjs(ticket.resolved_date).format('MMM D, YYYY hh:mm A')}</ReadValue></div>}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          <AccordionItem value="merged">
            <AccordionTrigger>
              Merged Tickets
              <span
                className="inline-flex"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <InfoHint focusable={false} width={210} align="center">
                  <span className="block font-semibold mb-[3px]">Merging tickets</span>
                  <span className="block text-white/75">
                    Links this ticket into a parent Portal ticket so duplicates are tracked as one.
                    Merging is one-way and can't be undone.
                  </span>
                </InfoHint>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <MergePanel ticket={ticket} onUpdated={onUpdated} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="jira">
            <AccordionTrigger count={(ticket.jira_ticket || '').split(',').filter(x => x.trim()).length || undefined}>
              Jira Ticket Link
            </AccordionTrigger>
            <AccordionContent>
              <JiraLinkPanel ticket={ticket} onUpdated={onUpdated} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="time">
            <AccordionTrigger>Time Analysis</AccordionTrigger>
            <AccordionContent>
              <TimeAnalysis
                ticket={ticket}
                turnover={activity.turnover}
                dept={user?.dept_slug}
                loading={activity.loading}
                error={activity.error}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="history">
            <AccordionTrigger count={activity.history.length || undefined}>History</AccordionTrigger>
            <AccordionContent>
              <HistoryTimeline
                ticket={ticket}
                dept={user?.dept_slug}
                history={activity.history}
                loading={activity.loading}
                error={activity.error}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="gallery">
            <AccordionTrigger>Email Gallery</AccordionTrigger>
            <AccordionContent>
              <EmailGallery ticketId={ticket.ticket_no} reloadKey={ticket.chats?.length || 0} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <ResolveSheet
        open={resolveOpen}
        onOpenChange={setResolveOpen}
        ticket={ticket}
        user={user}
        onResolved={onUpdated}
      />

      <StatusReasonDialog
        open={reasonStatus !== null}
        onOpenChange={(v) => { if (!v) setReasonStatus(null); }}
        ticketId={ticket.ticket_no}
        status={reasonStatus}
        saving={statusUpdating}
        onConfirm={handleReasonConfirm}
      />
    </aside>
  );
}
