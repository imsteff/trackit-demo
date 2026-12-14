import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import ChartCard from '../common/ChartCard';
import { CATEGORY_PALETTE, AXIS_TICK, tooltipStyle } from '../../lib/chartTheme';
import { useChartExport } from '../../hooks/useChartExport';

export default function BarChartCard({ title, subtitle, data = [], nameKey = 'name', dataKey = 'count', maxItems = 10, colors = CATEGORY_PALETTE, exportName, loading, className }) {
  const rows = data.slice(0, maxItems);
  const loadingRows = Math.min(7, maxItems);
  const height = Math.max(220, (rows.length || loadingRows) * 34 + 24);
  const { chartRef, menu } = useChartExport({ exportName, title, ready: rows.length > 0 });

  return (
    <ChartCard title={title} subtitle={subtitle} right={menu} empty={!rows.length} loading={loading} chartType="hbars" chartHeight={height} chartBars={loadingRows} className={className}>
      <div ref={chartRef} style={{ height }}>
        <ResponsiveContainer>
          <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 18, top: 4, bottom: 4 }}>
            <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
            <YAxis type="category" dataKey={nameKey} width={140} tick={AXIS_TICK} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
            <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} barSize={16}>
              {rows.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
