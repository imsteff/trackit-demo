import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import ticketService from '../../services/ticketService';
import FilterSelect from '../common/FilterSelect';
import MultiFilterSelect from '../common/MultiFilterSelect';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

const STATUS_OPTIONS = [
  { value: '6', label: 'Resolved' },
  { value: '3', label: 'In Progress' },
  { value: '4', label: 'On Hold' },
  { value: '5', label: 'Cancelled' },
  { value: '10', label: 'Escalated' },
];

const DATE_TYPE_OPTIONS = [
  { value: '', label: 'Date Filter' },
  { value: '1', label: 'Date Reported' },
  { value: '2', label: 'Last Update' },
  { value: '3', label: 'Date Resolved' },
];

const RESOLUTION_OPTIONS = [
  { value: '', label: 'All Resolutions' },
  { value: '0', label: 'SDA' },
  { value: '1', label: 'On-Site' },
];

const PRESETS = [
  { key: 'today', label: 'Today', range: () => [dayjs(), dayjs()] },
  { key: '7d', label: '7 Days', range: () => [dayjs().subtract(6, 'day'), dayjs()] },
  { key: '30d', label: '30 Days', range: () => [dayjs().subtract(29, 'day'), dayjs()] },
  { key: 'month', label: 'This Month', range: () => [dayjs().startOf('month'), dayjs()] },
];

const selectCls =
  'bg-canvas border border-line rounded-[7px] py-[7px] px-[10px] text-ink-soft text-[13px] outline-none focus:border-brand focus:bg-surface';

export default function ReportFilters({ filters, onChange, onApplyRange, onReset, onExport, exporting, isIT = true }) {
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  useEffect(() => {
    ticketService.getCategories().then(setCategories).catch(console.error);
    ticketService.getUsers().then(setTechnicians).catch(console.error);
  }, []);

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map((c) => ({ value: c.cat_id, label: c.cat_name })),
  ];
  const technicianOptions = [
    { value: '', label: 'All Technicians' },
    ...technicians.map((t) => ({ value: t.value, label: t.label })),
  ];

  const applyPreset = (preset) => {
    const [start, end] = preset.range();
    onApplyRange({
      date_type: filters.date_type || '1',
      startdate: start.format('YYYY-MM-DD'),
      enddate: end.format('YYYY-MM-DD'),
    });
  };

  return (
    <div className="bg-surface border border-line rounded-[10px] p-4 mb-[14px] flex flex-col gap-[12px]">
      <div className="flex flex-wrap gap-[10px]">
        <div className="relative flex-[2] min-w-[220px]">
          <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-faint text-[15px]" />
          <input
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search ticket ID or outlet..."
            autoComplete="off"
            className="w-full bg-canvas border border-line rounded-[7px] py-[7px] pl-8 pr-[32px] text-ink-soft text-[13px] outline-none focus:border-brand focus:bg-surface placeholder:text-faint"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange('search', '')}
              aria-label="Clear search"
              className="absolute right-[8px] top-1/2 -translate-y-1/2 w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-faint hover:text-ink hover:bg-line-soft transition-colors"
            >
              <i className="ti ti-x text-[12px]" />
            </button>
          )}
        </div>

        <MultiFilterSelect className="flex-1 min-w-[140px]" value={filters.ticket_status} onChange={(v) => onChange('ticket_status', v)} options={STATUS_OPTIONS} placeholder="All Closed" searchable={false} />
        {isIT && (
          <FilterSelect className="flex-1 min-w-[140px]" value={filters.ticket_category} onChange={(v) => onChange('ticket_category', v)} options={categoryOptions} />
        )}
        {isIT && (
          <FilterSelect className="flex-1 min-w-[140px]" value={filters.ticket_resolution} onChange={(v) => onChange('ticket_resolution', v)} options={RESOLUTION_OPTIONS} />
        )}
        <FilterSelect className="flex-1 min-w-[140px]" value={filters.technician} onChange={(v) => onChange('technician', v)} options={technicianOptions} />
      </div>

      <div className="flex flex-wrap items-center gap-x-[14px] gap-y-[10px]">
        <div className="flex items-center gap-[8px]">
          <span className="text-[10px] font-bold uppercase tracking-[0.5px] text-faint">Date</span>
          <FilterSelect className="w-[150px]" value={filters.date_type} onChange={(v) => onChange('date_type', v)} options={DATE_TYPE_OPTIONS} />
          <input type="date" className={selectCls} value={filters.startdate} disabled={!filters.date_type} onChange={(e) => onChange('startdate', e.target.value)} />
          <span className="text-faint text-[13px]">–</span>
          <input type="date" className={selectCls} value={filters.enddate} disabled={!filters.date_type} onChange={(e) => onChange('enddate', e.target.value)} />
        </div>

        <div className="h-[22px] w-px bg-line hidden md:block" />

        <div className="flex items-center gap-[6px]">
          <span className="text-[10px] font-bold uppercase tracking-[0.5px] text-faint">Quick</span>
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => applyPreset(p)}
              className="px-[10px] py-[5px] rounded-[7px] text-[12px] font-medium bg-canvas border border-line text-ink-soft hover:border-brand hover:text-brand transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-[10px]">
          <button
            onClick={onReset}
            className="px-[10px] py-[5px] rounded-[7px] text-[12px] font-medium text-subtle hover:text-danger-ink transition-colors flex items-center gap-[5px]"
          >
            <i className="ti ti-refresh-dot text-[13px]" />
            Reset
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={exporting}
              className="bg-brand text-white rounded-[7px] px-4 py-[7px] text-[13px] font-medium flex items-center gap-[6px] hover:bg-brand-hover disabled:opacity-60 whitespace-nowrap outline-none"
            >
              <i className={`ti ${exporting ? 'ti-loader animate-spin' : 'ti-download'} text-[14px]`} />
              Export
              <i className="ti ti-chevron-down text-[11px]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onExport('csv')}>
                <i className="ti ti-file-type-csv text-[13px] text-subtle" />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onExport('excel')}>
                <i className="ti ti-file-type-xls text-[13px] text-subtle" />
                Export Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
