import { cn } from '@/lib/utils';
import { SkeletonChart } from './Skeletons';
import InfoHint from './InfoHint';

export default function ChartCard({ title, subtitle, right, empty, emptyText, loading, chartType = 'bars', chartHeight, chartBars, className, children }) {
  return (
    <div className={cn('bg-surface border border-line rounded-[10px] overflow-hidden flex flex-col', className)}>
      <div className="px-[14px] py-[10px] border-b border-line flex items-center gap-2">
        <div className="min-w-0 flex items-center gap-[6px]">
          <h3 className="text-[12px] font-bold uppercase tracking-[0.6px] text-subtle truncate min-w-0">{title}</h3>
          {subtitle && <span className="shrink-0"><InfoHint align="left" width={210}>{subtitle}</InfoHint></span>}
        </div>
        {right && <div className="ml-auto shrink-0">{right}</div>}
      </div>
      <div className="p-[10px] flex-1 min-h-0">
        {loading ? (
          <SkeletonChart variant={chartType} height={chartHeight} bars={chartBars} />
        ) : empty ? (
          <div className="h-full min-h-[220px] flex items-center justify-center gap-[6px] text-[12px] text-faint">
            <i className="ti ti-chart-bar-off text-[15px]" />
            {emptyText || 'No data for this filter.'}
          </div>
        ) : children}
      </div>
    </div>
  );
}
