import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const CELL_WIDTHS = ['70%', '55%', '80%', '48%', '65%', '60%', '75%'];

export function SkeletonTableRows({ rows = 8, cols = 4, cellClassName, rowClassName }) {
  return Array.from({ length: rows }).map((_, r) => (
    <tr key={r} className={cn('border-b border-line-soft', rowClassName)}>
      {Array.from({ length: cols }).map((_, c) => (
        <td key={c} className={cn('px-3 py-[10px]', cellClassName)}>
          <Skeleton className="h-[13px]" style={{ width: CELL_WIDTHS[c % CELL_WIDTHS.length] }} />
        </td>
      ))}
    </tr>
  ));
}

export function SkeletonGridRows({ rows = 10, cols = 6, template, className, rowClassName }) {
  return Array.from({ length: rows }).map((_, r) => (
    <div
      key={r}
      className={cn('px-4 py-[13px] gap-x-3 border-b border-line-soft', rowClassName)}
      style={{ display: 'grid', gridTemplateColumns: template }}
    >
      {Array.from({ length: cols }).map((_, c) => (
        <Skeleton key={c} className="h-[13px]" style={{ width: CELL_WIDTHS[(r + c) % CELL_WIDTHS.length] }} />
      ))}
    </div>
  ));
}

export function SkeletonList({ rows = 7, className, rowClassName }) {
  return (
    <div className={cn('p-4 flex flex-col gap-4', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className={cn('flex flex-col gap-[7px]', rowClassName)}>
          <Skeleton className="h-[10px]" style={{ width: `${70 + ((r * 5) % 20)}%` }} />
          <Skeleton className="h-[8px] w-[42%]" />
        </div>
      ))}
    </div>
  );
}

const BAR_HEIGHTS = ['38%', '62%', '50%', '78%', '55%', '33%', '70%', '46%', '73%', '41%', '60%', '52%'];
const BAR_WIDTHS = ['72%', '54%', '86%', '44%', '64%', '38%', '78%', '50%', '68%', '42%', '60%', '48%'];
const AREA_CLIP = 'polygon(0% 78%, 12% 58%, 25% 66%, 38% 38%, 50% 50%, 63% 26%, 75% 42%, 88% 20%, 100% 34%, 100% 100%, 0% 100%)';

export function SkeletonChart({ variant = 'bars', bars = 9, height = 240, className }) {
  if (variant === 'donut') {
    return (
      <div className={cn('flex items-center justify-center p-2', className)} style={{ height }}>
        <div className="relative">
          <Skeleton className="w-[150px] h-[150px] rounded-full" />
          <div className="absolute inset-0 m-auto w-[78px] h-[78px] rounded-full bg-surface" />
        </div>
      </div>
    );
  }
  if (variant === 'line') {
    return (
      <div className={cn('flex items-end p-2', className)} style={{ height }}>
        <div className="w-full h-[72%] animate-pulse bg-line-soft rounded-[4px]" style={{ clipPath: AREA_CLIP }} />
      </div>
    );
  }
  if (variant === 'hbars') {
    return (
      <div className={cn('flex flex-col justify-center gap-[12px] px-3 py-2', className)} style={{ height }}>
        {Array.from({ length: bars }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-[10px] w-[76px] shrink-0" />
            <Skeleton className="h-[16px] rounded-[3px]" style={{ width: BAR_WIDTHS[i % BAR_WIDTHS.length] }} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={cn('flex items-end gap-[10px] px-2 py-2', className)} style={{ height }}>
      {Array.from({ length: bars }).map((_, i) => (
        <Skeleton key={i} className="flex-1 rounded-[4px]" style={{ height: BAR_HEIGHTS[i % BAR_HEIGHTS.length] }} />
      ))}
    </div>
  );
}

export function SkeletonFormRows({ rows = 3, className, rowClassName }) {
  return (
    <div className={cn('divide-y divide-line-soft', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className={cn('flex items-center gap-3 px-5 py-[14px]', rowClassName)}>
          <Skeleton className="h-[17px] w-[17px] rounded-full" />
          <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
            <Skeleton className="h-[12px] w-[38%]" />
            <Skeleton className="h-[10px] w-[24%]" />
          </div>
          <Skeleton className="h-[34px] w-[70px] rounded-[7px]" />
          <Skeleton className="h-[12px] w-[64px]" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 8, className, rowClassName }) {
  return (
    <div className={cn('divide-y divide-line-soft', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className={cn('flex items-center gap-3 px-[14px] py-[12px]', rowClassName)}>
          <Skeleton className="h-[13px] w-[64px]" />
          <Skeleton className="h-[13px] flex-1" style={{ maxWidth: `${55 + ((r * 7) % 30)}%` }} />
          <Skeleton className="h-[20px] w-[70px] rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonMenu({ rows = 5, className }) {
  return (
    <div className={cn('py-1', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-2 px-3 py-[7px]">
          <Skeleton className="h-4 w-4 rounded-full shrink-0" />
          <Skeleton className="h-[11px]" style={{ width: `${48 + ((r * 11) % 40)}%` }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTimeline({ rows = 4, className }) {
  return (
    <div className={cn('flex flex-col gap-[14px] pt-1', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-[11px]">
          <Skeleton className="h-[26px] w-[26px] rounded-full shrink-0" />
          <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
            <Skeleton className="h-[11px]" style={{ width: `${45 + ((r * 13) % 35)}%` }} />
            <Skeleton className="h-[9px] w-[30%]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonText({ lines = 6, className }) {
  return (
    <div className={cn('flex flex-col gap-[10px]', className)}>
      {Array.from({ length: lines }).map((_, r) => (
        <Skeleton key={r} className="h-[11px]" style={{ width: r === lines - 1 ? '40%' : `${70 + ((r * 13) % 28)}%` }} />
      ))}
    </div>
  );
}

export function SkeletonTicketDetail() {
  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="px-6 py-[14px] border-b border-line flex items-center gap-3">
          <Skeleton className="h-[24px] w-[24px] rounded-[6px] shrink-0" />
          <div className="flex flex-col gap-[7px]">
            <Skeleton className="h-[15px] w-[160px]" />
            <Skeleton className="h-[10px] w-[230px]" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="h-[28px] w-[84px] rounded-[7px]" />
            <Skeleton className="h-[28px] w-[28px] rounded-[7px]" />
          </div>
        </div>

        <div className="px-6 h-[42px] border-b border-line flex items-center gap-5">
          <Skeleton className="h-[12px] w-[56px]" />
          <Skeleton className="h-[12px] w-[64px]" />
        </div>

        <div className="flex-1 min-h-0 flex p-[16px_24px] overflow-hidden">
          <div className="flex-1 min-w-0 flex flex-col gap-[14px]">
            <div className="border border-line rounded-[10px] p-4 flex flex-col gap-3">
              <Skeleton className="h-[13px] w-[40%]" />
              <div className="grid grid-cols-2 gap-x-6 gap-y-[14px]">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex flex-col gap-[7px]">
                    <Skeleton className="h-[9px] w-[38%]" />
                    <Skeleton className="h-[12px]" style={{ width: `${60 + ((i * 9) % 30)}%` }} />
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-line rounded-[10px] p-4 flex flex-col gap-3">
              <Skeleton className="h-[12px] w-[30%]" />
              <Skeleton className="h-[72px] w-full rounded-[8px]" />
              <div className="flex justify-end gap-2">
                <Skeleton className="h-[30px] w-[84px] rounded-[7px]" />
                <Skeleton className="h-[30px] w-[84px] rounded-[7px]" />
              </div>
            </div>

            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="border border-line rounded-[10px] p-4 flex gap-3">
                <Skeleton className="h-[34px] w-[34px] rounded-full shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                  <Skeleton className="h-[11px] w-[30%]" />
                  <Skeleton className="h-[10px] w-[92%]" />
                  <Skeleton className="h-[10px] w-[76%]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="w-[340px] min-w-[340px] bg-surface border-l border-line flex flex-col p-4 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-[7px]">
            <Skeleton className="h-[9px] w-[34%]" />
            <Skeleton className="h-[32px] w-full rounded-[7px]" />
          </div>
        ))}
        <div className="h-px bg-line-soft my-1" />
        <Skeleton className="h-[12px] w-[45%]" />
        <Skeleton className="h-[56px] w-full rounded-[8px]" />
      </aside>
    </div>
  );
}
