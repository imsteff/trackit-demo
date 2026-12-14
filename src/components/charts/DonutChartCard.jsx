import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import ChartCard from '../common/ChartCard';
import { tooltipStyle } from '../../lib/chartTheme';
import { useChartExport } from '../../hooks/useChartExport';

export default function DonutChartCard({ title, subtitle, data = [], nameKey = 'name', dataKey = 'value', height = 260, exportName, loading, className }) {
  const legend = data.map((d) => ({ label: d[nameKey], color: d.color }));
  const { chartRef, menu } = useChartExport({ exportName, title, legend, ready: data.length > 0 });

  return (
    <ChartCard title={title} subtitle={subtitle} right={menu} empty={!data.length} loading={loading} chartType="donut" chartHeight={height} className={className}>
      <div ref={chartRef} style={{ height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey={dataKey} nameKey={nameKey} innerRadius={58} outerRadius={88} paddingAngle={2} stroke="none">
              {data.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
