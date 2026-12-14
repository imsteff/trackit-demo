import dayjs from 'dayjs';

function rangeLabel(filters) {
  const { startdate, enddate } = filters;
  if (startdate && enddate) {
    const s = dayjs(startdate);
    const e = dayjs(enddate);
    if (s.isSame(e, 'day')) return s.format('MMM D, YYYY');
    return s.year() === e.year()
      ? `${s.format('MMM D')} – ${e.format('MMM D, YYYY')}`
      : `${s.format('MMM D, YYYY')} – ${e.format('MMM D, YYYY')}`;
  }
  if (startdate) return `From ${dayjs(startdate).format('MMM D, YYYY')}`;
  if (enddate) return `Until ${dayjs(enddate).format('MMM D, YYYY')}`;
  return 'All time';
}

function Chip({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-[6px] h-[30px] px-[11px] rounded-[8px] bg-canvas border border-line text-[12px] font-medium text-subtle">
      <i className={`ti ${icon} text-[13px] text-faint`} />
      {children}
    </span>
  );
}

export default function ReportHeaderSummary({ total, loading, filters }) {
  const count = total ?? 0;
  return (
    <div className="hidden md:flex items-center gap-[10px]">
      <Chip icon="ti-calendar-event">{rangeLabel(filters)}</Chip>
      <Chip icon="ti-ticket">
        {loading ? '…' : `${count.toLocaleString()} ${count === 1 ? 'ticket' : 'tickets'}`}
      </Chip>
    </div>
  );
}
