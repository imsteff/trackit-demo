import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import StatusPill from '../../../components/common/StatusPill';
import PriorityBadge from '../../../components/common/PriorityBadge';
import Tooltip from '../../../components/common/Tooltip';

function MetaTime({ icon, label, value }) {
  return (
    <span className="inline-flex items-center gap-[5px] whitespace-nowrap">
      <i className={`ti ${icon} text-[12px] text-faint`} />
      <span className="font-medium text-subtle">{label}</span>
      <span className="text-subtle/80">{value ? dayjs(value).format('MMM D, YYYY hh:mm A') : '—'}</span>
    </span>
  );
}

export default function TicketTopbar({ ticket, priority, embedded = false, rightSlot }) {
  const navigate = useNavigate();
  const isIT = ticket.dept_status === 0;
  const hasUpdate = ticket.modified_at && ticket.modified_at !== ticket.created_at;

  return (
    <div className="bg-surface border-b border-line px-6 h-[64px] flex items-center gap-4 shrink-0">

      {!embedded && (
        <Tooltip label="Back to Tickets" placement="bottom" className="shrink-0">
          <button
            onClick={() => navigate('/tickets')}
            className="inline-flex items-center justify-center w-[30px] h-[30px] rounded-[7px] border border-line bg-canvas text-subtle hover:border-brand hover:text-brand transition-all shrink-0"
          >
            <i className="ti ti-arrow-left text-[15px]" />
          </button>
        </Tooltip>
      )}

      <div className="min-w-0">
        <div className="flex items-center gap-[10px]">
          <h1 className="text-[16px] font-bold text-ink tracking-[-0.3px] whitespace-nowrap">
            Ticket <span className="text-brand">{ticket.ticket_no}</span>
          </h1>
          {!isIT && <PriorityBadge priority={priority} />}
          <StatusPill status={ticket.ticket_status} resolutionType={ticket.resolution_type} deptStatus={ticket.dept_status} />
        </div>
        <div className="flex items-center gap-[14px] mt-[3px] text-[11px] text-faint">
          <MetaTime icon="ti-calendar-plus" label="Reported" value={ticket.created_at} />
          {hasUpdate && (
            <>
              <span className="h-[10px] w-px bg-line" />
              <MetaTime icon="ti-history" label="Updated" value={ticket.modified_at} />
            </>
          )}
        </div>
      </div>

      {rightSlot && <div className="ml-auto shrink-0">{rightSlot}</div>}
    </div>
  );
}
