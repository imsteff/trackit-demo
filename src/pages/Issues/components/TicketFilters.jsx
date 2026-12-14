import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FilterIcon } from './icons';
import { useAuth } from '../../../context/AuthContext';
import Tooltip from '../../../components/common/Tooltip';
import { Select as ShSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Checkbox } from '../../../components/ui/checkbox';

const STATUS_OPTS = [
  { value: '', label: 'All' },
  { value: '1', label: 'Waiting' },
  { value: '2', label: 'Customer Replied' },
  { value: '3', label: 'In Progress' },
  { value: '4', label: 'On Hold' },
  { value: '5', label: 'Cancelled' },
  { value: '6', label: 'Resolved' },
  { value: '8', label: 'For Verification' },
  { value: '10', label: 'Escalated' },
];

const PRIORITY_OPTS = [
  { value: '', label: 'All' },
  { value: 'P1', label: 'P1' },
  { value: 'P2', label: 'P2' },
  { value: 'P3', label: 'P3' },
];

const ASSIGNEE_OPTS = [
  { value: '', label: 'All' },
  { value: '__mine__', label: 'Me' },
  { value: '__none__', label: 'Unassigned' },
];

const TYPE_OPTS = [
  { value: '', label: 'All' },
  { value: '0', label: 'SDA' },
  { value: '1', label: 'On-site' },
];

export const EMPTY_FILTERS = { status: '', priority: '', assignee: '', type: '' };
export const activeCount = (f) => Object.values(f || {}).filter(Boolean).length;

const PANEL_W = 320;
const GUTTER = 8;

const ALL = '__all__';

function Select({ label, value, options, onChange }) {
  const current = options.find((o) => o.value === value) || options[0];
  return (
    <ShSelect
      value={value === '' ? ALL : value}
      onValueChange={(v) => onChange(v === ALL ? '' : v)}
    >
      <SelectTrigger
        aria-label={label}
        className="w-full rounded-[8px] border border-line bg-surface
                   pl-[13px] pr-[11px] py-[9px] h-auto text-[13px] text-ink
                   transition-[border-color,box-shadow] duration-150
                   hover:border-[#cbd5e1]
                   focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
      >
        <SelectValue>{`${label}: ${current.label}`}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value || ALL} value={o.value === '' ? ALL : o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </ShSelect>
  );
}

export default function TicketFilters({ filters, onChange, onSaveView }) {
  const { isIT } = useAuth();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [viewName, setViewName] = useState('');
  const [shareDept, setShareDept] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, maxH: 480 });
  const btnRef = useRef(null);
  const popRef = useRef(null);

  useEffect(() => { setDraft(filters); }, [filters]);

  const place = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const left = Math.max(GUTTER, Math.min(r.right - PANEL_W, window.innerWidth - PANEL_W - GUTTER));
    const top = r.bottom + GUTTER;
    setPos({ top, left, maxH: Math.max(240, window.innerHeight - top - GUTTER) });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (btnRef.current?.contains(e.target)) return;
      if (popRef.current?.contains(e.target)) return;
      if (e.target.closest?.('[data-radix-popper-content-wrapper]')) return;
      setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('[data-radix-popper-content-wrapper]')) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const set = (k) => (v) => {
    const next = { ...draft, [k]: v };
    setDraft(next);
    onChange(next);
  };

  const reset = () => { setDraft(EMPTY_FILTERS); onChange(EMPTY_FILTERS); };

  const save = () => {
    const name = viewName.trim();
    if (!name) return;
    onSaveView?.(name, draft, shareDept);
    setViewName('');
    setShareDept(false);
    setOpen(false);
  };

  const n = activeCount(filters);

  const panel = (
    <div
      ref={popRef}
      style={{ top: pos.top, left: pos.left, width: PANEL_W, maxHeight: pos.maxH }}
      className="fixed z-[100] rounded-[12px] bg-surface border border-line
                 shadow-[0_16px_40px_rgba(15,23,42,0.18)] flex flex-col overflow-hidden
                 animate-in fade-in-0 zoom-in-95 duration-150"
    >
      <div className="flex items-center gap-[9px] px-[15px] py-[12px] border-b border-line-soft shrink-0">
        <FilterIcon className="w-[16px] h-[16px] text-brand" />
        <span className="text-[14px] font-bold text-ink">Ticket Filters</span>
        <button
          type="button"
          onClick={reset}
          className="ml-auto inline-flex items-center gap-[5px] text-[12px] font-medium text-subtle
                     hover:text-brand transition-colors duration-150"
        >
          <i className="ti ti-refresh text-[13px]" />
          Reset
        </button>
      </div>

      <div className="p-[15px] flex flex-col gap-[10px] scrollbar-app overflow-y-auto">
        <Select label="Status"   value={draft.status}   options={STATUS_OPTS}   onChange={set('status')} />
        {!isIT && <Select label="Priority" value={draft.priority} options={PRIORITY_OPTS} onChange={set('priority')} />}
        <Select label="Assignee" value={draft.assignee} options={ASSIGNEE_OPTS} onChange={set('assignee')} />
        {isIT && <Select label="Type" value={draft.type} options={TYPE_OPTS} onChange={set('type')} />}
      </div>

      <div className="flex flex-col gap-[10px] px-[15px] py-[12px] border-t border-line-soft bg-canvas shrink-0">
        <label className="flex items-center gap-[8px] select-none cursor-pointer">
          <Checkbox checked={shareDept} onCheckedChange={(v) => setShareDept(v === true)} />
          <span className="text-[12px] text-ink-soft">Share with my department</span>
        </label>
        <div className="flex items-center gap-[9px]">
          <input
            value={viewName}
            onChange={(e) => setViewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
            placeholder="Name this view..."
            className="flex-1 min-w-0 rounded-[8px] border border-line bg-surface px-[11px] py-[8px]
                       text-[12.5px] text-ink placeholder:text-faint outline-none
                       transition-[border-color,box-shadow] duration-150
                       focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
          />
          <button
            type="button"
            onClick={save}
            disabled={!viewName.trim()}
            className="shrink-0 rounded-[8px] bg-brand hover:bg-brand-hover text-white
                       px-[13px] py-[8px] text-[12.5px] font-semibold
                       transition-[background-color,opacity] duration-150
                       disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Save view
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Tooltip label="Filters" placement="bottom" className="ml-auto shrink-0">
      <button
        ref={btnRef}
        type="button"
        onClick={() => { if (open) { setOpen(false); } else { place(); setOpen(true); } }}
        aria-label="Filters"
        aria-expanded={open}
        className={
          'relative inline-flex items-center justify-center w-[28px] h-[28px] rounded-[7px] shrink-0 ' +
          'outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand ' +
          (open || n ? 'bg-brand-tint text-brand' : 'text-subtle hover:bg-canvas hover:text-ink')
        }
      >
        <FilterIcon className="w-[16px] h-[16px]" />
        {n > 0 && (
          <span className="absolute -top-[3px] -right-[3px] min-w-[14px] h-[14px] px-[3px] rounded-full
                           bg-brand text-white text-[9px] font-bold leading-[14px] text-center">
            {n}
          </span>
        )}
      </button>
      </Tooltip>
      {open && createPortal(panel, document.body)}
    </>
  );
}
