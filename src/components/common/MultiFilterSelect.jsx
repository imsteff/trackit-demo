import { useState, useMemo } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

export default function MultiFilterSelect({ value = [], onChange, options = [], placeholder = 'All', searchable = true, className }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = new Set(value.map(String));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const label =
    value.length === 0 ? placeholder
    : value.length === 1 ? (options.find((o) => String(o.value) === String(value[0]))?.label || '1 selected')
    : `${value.length} selected`;

  const toggle = (v) => {
    const key = String(v);
    const next = new Set(selected);
    if (next.has(key)) next.delete(key); else next.add(key);
    onChange([...next]);
  };

  return (
    <Popover modal open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQuery(''); }}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={
            'flex items-center justify-between gap-[6px] rounded-[7px] border border-line bg-canvas ' +
            'px-[10px] py-[7px] text-[12.5px] text-ink outline-none transition-colors ' +
            'hover:border-brand focus:border-brand ' + (className || '')
          }
        >
          <span className={value.length ? 'truncate' : 'text-faint truncate'}>{label}</span>
          <i className="ti ti-selector text-[15px] text-faint shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[240px] p-0 overflow-hidden">
        {searchable && (
          <div className="p-[8px] border-b border-line">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              placeholder="Search…"
              className="w-full bg-canvas border border-line rounded-[6px] py-[6px] px-[8px] text-[12.5px] text-ink outline-none focus:border-brand placeholder:text-faint"
            />
          </div>
        )}
        <div className="max-h-[240px] overflow-y-auto scrollbar-app py-[4px]">
          {filtered.length === 0 ? (
            <div className="px-[12px] py-[10px] text-[12px] text-faint text-center">No matches</div>
          ) : (
            filtered.map((o) => {
              const on = selected.has(String(o.value));
              return (
                <button
                  key={String(o.value)}
                  type="button"
                  onClick={() => toggle(o.value)}
                  className="w-full flex items-center gap-[8px] px-[10px] py-[7px] text-[12.5px] text-ink-soft hover:bg-canvas text-left"
                >
                  <span
                    className={
                      'w-[15px] h-[15px] rounded-[4px] border flex items-center justify-center shrink-0 ' +
                      (on ? 'bg-brand border-brand' : 'border-line')
                    }
                  >
                    {on && <i className="ti ti-check text-[11px] text-white" />}
                  </span>
                  <span className="truncate">{o.label}</span>
                </button>
              );
            })
          )}
        </div>
        {value.length > 0 && (
          <div className="p-[6px] border-t border-line">
            <button
              type="button"
              onClick={() => onChange([])}
              className="w-full text-[12px] font-medium text-subtle hover:text-danger-ink py-[5px] rounded-[6px] hover:bg-canvas transition-colors"
            >
              Clear selection
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
