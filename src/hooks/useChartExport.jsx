import { useRef } from 'react';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { downloadChartImage, printChart } from '../utils/exportChart';

export function useChartExport({ exportName, title, legend = null, ready = true } = {}) {
  const chartRef = useRef(null);
  const svg = () => chartRef.current?.querySelector('svg');
  const saveImage = (type) => { const el = svg(); if (el) downloadChartImage(el, exportName, type, legend); };
  const doPrint = () => { const el = svg(); if (el) printChart(el, title, legend); };

  const menu = exportName && ready ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Chart options"
        className="w-[28px] h-[28px] rounded-[6px] inline-flex items-center justify-center text-subtle hover:text-brand hover:bg-brand-tint transition-colors outline-none"
      >
        <i className="ti ti-dots-vertical text-[15px]" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => saveImage('png')}>
          <i className="ti ti-photo-down text-[13px] text-subtle" />
          Save as PNG
          <span className="ml-auto pl-3 text-[10px] text-faint">transparent</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => saveImage('jpeg')}>
          <i className="ti ti-photo text-[13px] text-subtle" />
          Save as JPEG
          <span className="ml-auto pl-3 text-[10px] text-faint">white bg</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={doPrint}>
          <i className="ti ti-printer text-[13px] text-subtle" />
          Print
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null;

  return { chartRef, menu };
}
