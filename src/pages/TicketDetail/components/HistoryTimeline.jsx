import { useMemo } from 'react';
import dayjs from 'dayjs';
import UserAvatar from '../../../components/common/UserAvatar';
import Tooltip from '../../../components/common/Tooltip';
import { useUserDirectory } from '../../../hooks/useUserDirectory';
import { STATUS_META } from '../../../components/common/StatusDropdown';
import { toHistoryEvents } from '../../../utils/historyLog';
import { SkeletonTimeline } from '../../../components/common/Skeletons';

function Row({ ev, avatarFor, last }) {
  return (
    <li className="relative flex gap-[11px] pb-[14px] last:pb-0">

      {!last && <span aria-hidden className="absolute left-[13px] top-[28px] bottom-0 w-px bg-line" />}

      <UserAvatar name={ev.who} src={avatarFor(ev.who)} size={26} className="mt-[1px] z-[1]" />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-[7px] flex-wrap">
          <i aria-hidden className={`ti ${ev.icon} text-[12px] ${ev.tone}`} />
          <span className="text-[12px] font-semibold text-ink leading-tight">{ev.title}</span>
          <time
            dateTime={ev.at || undefined}
            className="text-[10px] text-faint tabular-nums ml-auto shrink-0"
          >
            {ev.at ? dayjs(ev.at).format('MMM D, YYYY h:mm A') : '—'}
          </time>
        </div>
        <div className="text-[11px] text-subtle mt-[2px] min-w-0">
          <Tooltip label={ev.who || ''} className="max-w-full min-w-0">
            <span className="truncate">{ev.who || 'System'}</span>
          </Tooltip>
        </div>
        {ev.detail && (
          <p className="text-[11px] text-ink-soft mt-[4px] line-clamp-3 break-words">{ev.detail}</p>
        )}
      </div>
    </li>
  );
}

export default function HistoryTimeline({ ticket, dept, history = [], loading = false, error = null }) {
  const { avatarFor } = useUserDirectory(dept);
  const meta = STATUS_META[ticket?.ticket_status];

  const events = useMemo(() => toHistoryEvents(history), [history]);

  return (
    <div className="pt-1">
      {meta && (
        <div className="flex items-center gap-[7px] mb-[10px] pb-[10px] border-b border-line-soft">
          <span className="text-[10px] font-semibold text-faint uppercase tracking-[0.5px]">Currently</span>
          <span className="text-[11.5px] font-bold text-ink">{meta.label}</span>
          {meta.category !== meta.label && (
            <span className="text-[10.5px] text-faint">· {meta.category}</span>
          )}
        </div>
      )}

      {loading && <SkeletonTimeline rows={4} />}

      {!loading && error && (
        <p className="text-[11.5px] text-[#dc2626] py-2">Couldn’t load history.</p>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-[11.5px] text-faint py-2">No history recorded for this ticket.</p>
      )}

      {!loading && !error && events.length > 0 && (
        <ol className="flex flex-col">
          {events.map((ev, i) => (
            <Row key={ev.key} ev={ev} avatarFor={avatarFor} last={i === events.length - 1} />
          ))}
        </ol>
      )}
    </div>
  );
}
