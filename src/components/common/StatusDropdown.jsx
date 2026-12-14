import { useEffect, useRef, useState } from 'react';
import { ArrowRightIcon } from '../../pages/Issues/components/icons';

export const STATUS_META = {
  1:  { label: 'Waiting',     category: 'To Do',       tone: 'amber'  },
  2:  { label: 'Customer Replied', category: 'To Do',  tone: 'cyan'   },
  3:  { label: 'In Progress', category: 'In Progress', tone: 'blue'   },
  4:  { label: 'On Hold',     category: 'In Progress', tone: 'violet' },
  5:  { label: 'Cancelled',   category: 'Done',        tone: 'red'    },
  6:  { label: 'Resolved',    category: 'Done',        tone: 'green'  },
  7:  { label: 'Merged',      category: 'Done',        tone: 'slate'  },
  8:  { label: 'For Verification', category: 'In Progress', tone: 'brand' },
  10: { label: 'Escalated',   category: 'In Progress', tone: 'red'    },
};

const TONE = {
  amber:  'bg-[#f59e0b] hover:bg-[#d97706]',
  cyan:   'bg-[#0891b2] hover:bg-[#0e7490]',
  blue:   'bg-[#2563eb] hover:bg-[#1d4ed8]',
  violet: 'bg-[#7c3aed] hover:bg-[#6d28d9]',
  red:    'bg-[#dc2626] hover:bg-[#b91c1c]',
  green:  'bg-[#16a34a] hover:bg-[#15803d]',
  slate:  'bg-[#64748b] hover:bg-[#475569]',
  brand:  'bg-brand hover:bg-brand-hover',
};

const CATEGORY_TONE = {
  'To Do':       'text-[#64748b]',
  'In Progress': 'text-[#2563eb]',
  Done:          'text-[#16a34a]',
};

export default function StatusDropdown({ status, options, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef(null);

  const current = STATUS_META[status] || { label: 'Unknown', category: 'To Do', tone: 'slate' };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const pick = async (value) => {
    if (value === status) { setOpen(false); return; }
    setBusy(true);
    try { await onChange(value); } finally { setBusy(false); setOpen(false); }
  };

  const transitions = options.filter((o) => o.value !== status);

  return (
    <div ref={wrapRef} className="relative inline-flex">
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={
          'inline-flex items-center rounded-[7px] overflow-hidden text-white shadow-sm ' +
          'transition-[background-color,opacity] duration-150 disabled:opacity-60 ' +
          (TONE[current.tone] || TONE.slate)
        }
      >
        <span className="px-[13px] py-[6px] text-[12px] font-bold tracking-[-0.1px] whitespace-nowrap">
          {busy ? 'Saving…' : current.label}
        </span>
        <span className="w-px self-stretch bg-white/25" />
        <span className="px-[7px] py-[6px] flex items-center">
          <i className={`ti ti-chevron-down text-[13px] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-[calc(100%+6px)] z-50 min-w-[248px] rounded-[10px]
                     bg-surface border border-line shadow-[0_12px_32px_rgba(15,23,42,0.16)]
                     py-[6px] overflow-hidden
                     origin-top-left animate-in fade-in-0 zoom-in-95 duration-150"
        >
          {transitions.length === 0 && (
            <p className="px-4 py-3 text-[12px] text-faint">No transitions available.</p>
          )}
          {transitions.map((o) => {
            const meta = STATUS_META[o.value] || { label: o.label, category: 'To Do' };
            return (
              <button
                key={o.value}
                role="menuitem"
                onClick={() => pick(o.value)}
                className="group w-full flex items-center gap-[12px] px-[15px] py-[9px] text-left
                           outline-none transition-colors duration-100
                           hover:bg-canvas focus-visible:bg-canvas"
              >
                <ArrowRightIcon className="w-[17px] h-[17px] text-faint group-hover:text-brand transition-colors shrink-0" />
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold text-ink leading-tight truncate">
                    {o.label}
                  </span>
                  <span className={`block text-[11px] font-medium leading-tight mt-[1px] ${CATEGORY_TONE[meta.category] || 'text-faint'}`}>
                    {meta.category}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
