import { AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import ChartCard from '../common/ChartCard';
import { AXIS_TICK, GRID_STROKE, tooltipStyle } from '../../lib/chartTheme';
import { useChartExport } from '../../hooks/useChartExport';

export default function TrendChartCard({ title, subtitle, data = [], xKey = 'period', series = [], height = 300, right, exportName, loading, className }) {
  const legend = series.map((s) => ({ label: s.label, color: s.color }));
  const { chartRef, menu } = useChartExport({ exportName, title, legend, ready: data.length > 0 });
  const headerRight = (right || menu) ? <div className="flex items-center gap-2">{right}{menu}</div> : null;

  return (
    <ChartCard title={title} subtitle={subtitle} right={headerRight} empty={!data.length} loading={loading} chartType="line" chartHeight={height} className={className}>
      <div ref={chartRef} style={{ height }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 4 }}>
            <defs>
              {series.map((s) => (
                <linearGradient key={s.key} id={`trend-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={GRID_STROKE} />
            <XAxis dataKey={xKey} tick={AXIS_TICK} axisLine={false} tickLine={false} minTickGap={24} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} width={34} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            {series.map((s) => (
              <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} fill={`url(#trend-${s.key})`} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
