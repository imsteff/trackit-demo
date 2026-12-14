import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import ChartCard from '../common/ChartCard';
import { AXIS_TICK, GRID_STROKE, tooltipStyle } from '../../lib/chartTheme';
import { useChartExport } from '../../hooks/useChartExport';

export default function StackedBarChartCard({ title, subtitle, data = [], nameKey = 'name', keys = [], height = 300, right, exportName, loading, className }) {
  const legend = keys.map((k) => ({ label: k.label, color: k.color }));
  const { chartRef, menu } = useChartExport({ exportName, title, legend, ready: data.length > 0 });
  const headerRight = (right || menu) ? <div className="flex items-center gap-2">{right}{menu}</div> : null;

  return (
    <ChartCard title={title} subtitle={subtitle} right={headerRight} empty={!data.length} loading={loading} chartHeight={height} chartBars={6} className={className}>
      <div ref={chartRef} style={{ height }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ left: 0, right: 8, top: 6, bottom: 28 }}>
            <CartesianGrid vertical={false} stroke={GRID_STROKE} />
            <XAxis dataKey={nameKey} tick={AXIS_TICK} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={54} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} width={34} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            {keys.map((k) => (
              <Bar key={k.key} dataKey={k.key} name={k.label} stackId="a" fill={k.color} radius={[2, 2, 0, 0]} barSize={24} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
