import { useMemo } from 'react';
import dayjs from 'dayjs';
import UserAvatar from '../../../components/common/UserAvatar';
import Tooltip from '../../../components/common/Tooltip';
import { useUserDirectory } from '../../../hooks/useUserDirectory';
import { formatDuration } from '../../../utils/formatDuration';
import { buildTimeAnalysis, shareOf, UNASSIGNED } from '../../../utils/timeAnalysis';
import { SkeletonTimeline } from '../../../components/common/Skeletons';

function HolderRow({ holder, totalMs, avatarFor }) {
  const pct = shareOf(holder.ms, totalMs);
  const isUnassigned = holder.who === UNASSIGNED;

  return (
    <li className="py-[7px] border-b border-line-soft last:border-b-0">
      <div className="flex items-center gap-[8px]">
        {isUnassigned ? (
          <span
            aria-hidden
            className="w-[22px] h-[22px] rounded-full bg-canvas border border-dashed border-line
                       flex items-center justify-center shrink-0"
          >
            <i className="ti ti-user-question text-[11px] text-faint" />
          </span>
        ) : (
          <UserAvatar name={holder.who} src={avatarFor(holder.who)} size={22} className="shrink-0" />
        )}

        <Tooltip label={holder.who} className="min-w-0 flex-1">
          <span
            className={`min-w-0 max-w-full truncate text-[12px] font-semibold ${isUnassigned ? 'text-faint italic' : 'text-ink'}`}
          >
            {holder.who}
            {holder.stints > 1 && (
              <Tooltip label={`Held this ticket ${holder.stints} times`}>
                <span className="ml-[5px] font-normal text-[10px] text-faint">×{holder.stints}</span>
              </Tooltip>
            )}
          </span>
        </Tooltip>

        <span className="text-[11.5px] font-semibold tabular-nums text-ink shrink-0">
          {formatDuration(holder.ms)}
        </span>
      </div>

      <div className="flex items-center gap-[7px] mt-[5px] pl-[30px]">
        <span aria-hidden className="h-[4px] flex-1 rounded-full bg-line-soft overflow-hidden">

          <span
            className={`block h-full rounded-full ${isUnassigned ? 'bg-[#cbd5e1]' : 'bg-brand'}`}
            style={{ width: `${Math.max(pct, 1.5)}%` }}
          />
        </span>
        <span className="text-[10px] text-faint tabular-nums w-[30px] text-right shrink-0">{pct}%</span>
        {holder.ongoing && (
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.4px] text-brand shrink-0">now</span>
        )}
      </div>
    </li>
  );
}

export default function TimeAnalysis({ ticket, turnover = [], dept, loading = false, error = null }) {
  const { avatarFor } = useUserDirectory(dept);

  const data = useMemo(
    () => (ticket
      ? buildTimeAnalysis({
          createdAt: ticket.created_at,
          resolvedDate: ticket.resolved_date,
          status: ticket.ticket_status,
          turnover,
        })
      : null),
    [ticket?.created_at, ticket?.resolved_date, ticket?.ticket_status, turnover],
  );

  if (!ticket) return null;
  if (!data) return <p className="text-[11.5px] text-faint py-2">No timestamps on this ticket.</p>;

  const { holders, totalMs, createdAt, endsAt, isResolved, handoffs } = data;

  return (
    <div className="pt-1">
      <div className="flex items-baseline gap-2 pb-[8px] mb-[6px] border-b border-line-soft">
        <span className="text-[10px] font-semibold text-faint uppercase tracking-[0.5px] w-[104px] shrink-0">
          {isResolved ? 'Total duration' : 'Open for'}
        </span>
        <span className={`text-[12px] font-bold tabular-nums ${isResolved ? 'text-ink' : 'text-brand'}`}>
          {formatDuration(totalMs)}
        </span>
        <span className="ml-auto text-[10px] text-faint tabular-nums shrink-0">
          {dayjs(createdAt).format('MMM D')} → {isResolved ? dayjs(endsAt).format('MMM D, YYYY') : 'now'}
        </span>
      </div>

      {loading && <SkeletonTimeline rows={3} />}
      {!loading && error && (
        <p className="text-[11.5px] text-[#dc2626] py-2">Couldn’t load assignment history.</p>
      )}

      {!loading && !error && (
        <>
          <ul className="flex flex-col">
            {holders.map((h) => (
              <HolderRow key={h.who} holder={h} totalMs={totalMs} avatarFor={avatarFor} />
            ))}
          </ul>
          <p className="text-[10px] text-faint mt-[7px] leading-snug">
            {handoffs === 0
              ? 'Never assigned.'
              : `${handoffs} assignment${handoffs === 1 ? '' : 's'}${isResolved ? '' : ' · still open, the current holder’s time is counting'}`}
          </p>
        </>
      )}
    </div>
  );
}
