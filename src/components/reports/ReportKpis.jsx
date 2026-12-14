import StatCard from '../common/StatCard';
import { formatDuration } from '../../utils/formatDuration';

const slaTone = (rate) => (rate == null ? 'default' : rate >= 90 ? 'success' : rate < 75 ? 'danger' : 'brand');

export default function ReportKpis({ kpis, loading, showSla = true }) {
  const k = kpis || {};
  const avg = k.avgResolutionSeconds != null ? formatDuration(k.avgResolutionSeconds * 1000) : '—';

  const tiles = [
    { label: 'Total', value: k.total ?? 0, icon: 'ti-ticket', tone: 'default' },
    { label: 'Resolved', value: k.resolved ?? 0, icon: 'ti-circle-check', tone: 'success' },
    { label: 'On Hold', value: k.onHold ?? 0, icon: 'ti-player-pause', tone: 'default' },
    { label: 'Cancelled', value: k.cancelled ?? 0, icon: 'ti-ban', tone: 'danger' },
    { label: 'Escalated', value: k.escalated ?? 0, icon: 'ti-arrow-up-right', tone: 'danger' },
    { label: 'Avg Resolution', value: avg, icon: 'ti-clock', tone: 'brand' },
    ...(showSla ? [{
      label: 'SLA Met',
      value: k.slaRate != null ? `${k.slaRate}%` : '—',
      icon: 'ti-gauge',
      tone: slaTone(k.slaRate),
      hint: k.slaMet != null
        ? `${k.slaMet} met · ${k.slaBreached} breached${k.slaSampled ? ` · est. (last ${(k.slaSampleSize ?? 0).toLocaleString()})` : ''}`
        : undefined,
    }] : []),
  ];

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 ${showSla ? 'lg:grid-cols-7' : 'lg:grid-cols-6'} gap-[12px] mb-[14px]`}>
      {tiles.map((t) => <StatCard key={t.label} {...t} loading={loading} />)}
    </div>
  );
}
