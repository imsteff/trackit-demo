import DonutChartCard from '../charts/DonutChartCard';
import BarChartCard from '../charts/BarChartCard';
import StackedBarChartCard from '../charts/StackedBarChartCard';
import TrendChartCard from '../charts/TrendChartCard';
import { statusLabel, statusColor, RESOLUTION_COLORS, TREND_COLORS } from '../../lib/chartTheme';

const BUCKETS = [{ v: 'day', l: 'Day' }, { v: 'week', l: 'Week' }, { v: 'month', l: 'Month' }, { v: 'year', l: 'Year' }];

function BucketToggle({ value, onChange }) {
  return (
    <div className="flex items-center gap-[2px] bg-canvas border border-line rounded-[7px] p-[2px]">
      {BUCKETS.map((b) => (
        <button
          key={b.v}
          onClick={() => onChange(b.v)}
          className={`px-[8px] py-[3px] rounded-[5px] text-[11px] font-semibold transition-colors ${value === b.v ? 'bg-brand text-white' : 'text-subtle hover:text-ink'}`}
        >
          {b.l}
        </button>
      ))}
    </div>
  );
}

export default function ReportCharts({ summary, bucket, onBucketChange, loading }) {
  const byStatus = (summary?.byStatus || []).map((r) => ({
    name: statusLabel(r.status), value: r.count, color: statusColor(r.status),
  }));
  const byCategory = summary?.byCategory || [];
  const byResolution = summary?.byResolution || [];
  const trend = summary?.trend?.points || [];
  const byApplication = summary?.categoryDimension === 'application';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px] mb-[14px]">
      <TrendChartCard
        title="Tickets Over Time"
        subtitle="Reported vs resolved"
        className="lg:col-span-2"
        data={trend}
        series={[
          { key: 'reported', label: 'Reported', color: TREND_COLORS.reported },
          { key: 'resolved', label: 'Resolved', color: TREND_COLORS.resolved },
        ]}
        right={<BucketToggle value={bucket} onChange={onBucketChange} />}
        exportName="tickets-over-time"
        loading={loading}
      />

      <DonutChartCard title="Tickets by Status" subtitle="Current filter" data={byStatus} exportName="tickets-by-status" loading={loading} />
      <BarChartCard
        title={byApplication ? 'Top Applications' : 'Top Categories'}
        subtitle="By ticket volume"
        data={byCategory}
        exportName={byApplication ? 'top-applications' : 'top-categories'}
        loading={loading}
      />

      {!byApplication && (
        <StackedBarChartCard
          title="Resolved Breakdown"
          subtitle="SDA vs On-Site by category"
          className="lg:col-span-2"
          data={byResolution}
          keys={[
            { key: 'sda', label: 'SDA', color: RESOLUTION_COLORS.sda },
            { key: 'onsite', label: 'On-Site', color: RESOLUTION_COLORS.onsite },
          ]}
          exportName="resolved-breakdown"
          loading={loading}
        />
      )}
    </div>
  );
}
