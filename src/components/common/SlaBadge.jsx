const META = {
  ok:       { cls: 'bg-[#f0fdf4] text-[#16a34a]', icon: 'ti-clock' },
  due_soon: { cls: 'bg-[#fffbeb] text-[#d97706]', icon: 'ti-clock-exclamation' },
  overdue:  { cls: 'bg-[#fef2f2] text-[#dc2626]', icon: 'ti-alert-triangle' },
  paused:   { cls: 'bg-[#f1f5f9] text-[#64748b]', icon: 'ti-player-pause' },
  met:      { cls: 'bg-[#f0fdf4] text-[#16a34a]', icon: 'ti-circle-check' },
  breached: { cls: 'bg-[#fef2f2] text-[#dc2626]', icon: 'ti-flag' },
};

const fmt = (secs, perDay) => {
  const d = secs / perDay;
  if (d >= 1) return `${d.toFixed(1).replace(/\.0$/, '')}d`;
  const h = secs / 3600;
  if (h >= 1) return `${Math.round(h)}h`;
  return `${Math.max(1, Math.round(secs / 60))}m`;
};

export default function SlaBadge({ sla, showResolved = true }) {
  if (!sla) return null;
  const meta = META[sla.state];
  if (!meta) return null;
  if (sla.resolved && !showResolved) return null;

  const perDay = sla.targetSeconds / sla.targetDays;
  let label;
  if (sla.state === 'overdue') label = `Overdue ${fmt(-sla.remainingSeconds, perDay)}`;
  else if (sla.state === 'paused') label = 'Paused';
  else if (sla.state === 'met') label = 'On time';
  else if (sla.state === 'breached') label = 'Breached';
  else label = `${fmt(sla.remainingSeconds, perDay)} left`;

  return (
    <span className={`inline-flex items-center gap-[4px] px-[7px] h-[18px] rounded-[5px] text-[10px] font-semibold whitespace-nowrap ${meta.cls}`}>
      <i className={`ti ${meta.icon} text-[11px]`} />
      {label}
    </span>
  );
}
