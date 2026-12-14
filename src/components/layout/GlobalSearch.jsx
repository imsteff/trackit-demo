import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ticketService from '../../services/ticketService';
import StatusPill from '../../components/common/StatusPill';
import { getPlainSubject } from '../../utils/htmlUtils';
import { SearchIcon } from '../../pages/Issues/components/icons';

const MIN_CHARS = 2;

export default function GlobalSearch() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const q = term.trim();
    if (q.length < MIN_CHARS) { setResults([]); setLoading(false); return; }
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const data = await ticketService.searchGlobal(q);
        setResults(data.results || []);
        setActive(0);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 220);
    return () => clearTimeout(id);
  }, [term]);

  useEffect(() => {
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const q = term.trim();
  const showPanel = open && focused && q.length >= MIN_CHARS;

  const clear = () => { setTerm(''); setResults([]); inputRef.current?.focus(); };

  const goto = (row) => {
    if (!row) return;
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/tickets/${row.ticket_no}`);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); e.currentTarget.blur(); return; }
    if (!showPanel || !results.length) {
      if (e.key === 'Enter') e.preventDefault();
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); goto(results[active]); }
  };

  return (
    <div ref={boxRef} className="flex-1 max-w-[480px] mx-auto relative">
      <SearchIcon
        className={
          'absolute left-[13px] top-[18px] -translate-y-1/2 w-[15px] h-[15px] z-10 ' +
          'transition-colors duration-200 ' +
          (focused ? 'text-brand' : 'text-nav-icon')
        }
      />
      <input
        ref={inputRef}
        value={term}
        onChange={(e) => { setTerm(e.target.value); setOpen(true); }}
        onFocus={() => { setFocused(true); setOpen(true); }}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        placeholder="Search tickets, outlets, ticket no."
        autoComplete="off"
        className="w-full h-[36px] rounded-[8px] pl-[36px] pr-[64px] text-[13px] outline-none
                   bg-white/[0.06] text-white placeholder:text-nav-icon
                   border border-nav-line
                   transition-[background-color,border-color,box-shadow] duration-200 ease-out
                   hover:bg-white/[0.09]
                   focus:bg-white/[0.10] focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.18)]"
      />
      {term ? (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute right-[8px] top-[18px] -translate-y-1/2 w-[22px] h-[22px] rounded-[6px]
                     flex items-center justify-center text-nav-icon
                     hover:text-white hover:bg-white/[0.10] transition-colors"
        >
          <i className="ti ti-x text-[13px]" />
        </button>
      ) : (
        <kbd
          aria-hidden
          className="absolute right-[10px] top-[18px] -translate-y-1/2 hidden md:flex items-center gap-[2px]
                     h-[20px] px-[6px] rounded-[5px] border border-nav-line bg-white/[0.05]
                     text-[10px] font-semibold text-nav-icon pointer-events-none select-none"
        >
          {isMac ? '⌘' : 'Ctrl'} K
        </kbd>
      )}

      {showPanel && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[60] max-h-[420px] scrollbar-app overflow-y-auto
                     rounded-[10px] border border-line bg-surface shadow-[0_16px_40px_-12px_rgba(15,23,42,0.35)]
                     ring-1 ring-black/[0.04] py-[5px]"
        >
          {loading && results.length === 0 ? (
            <div className="px-4 py-6 text-center text-[12px] text-faint">Searching…</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center text-[12px] text-faint">
              No matches for “{q}”.
            </div>
          ) : (
            results.map((r, i) => (
              <button
                key={r.ticket_no}
                type="button"
                onClick={() => goto(r)}
                onMouseEnter={() => setActive(i)}
                className={
                  'w-full text-left px-[13px] py-[9px] flex items-start gap-[10px] transition-colors ' +
                  (i === active ? 'bg-brand-tint' : 'hover:bg-canvas')
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-[8px]">
                    <span className="text-[11.5px] font-bold text-brand font-mono tracking-[0.2px] shrink-0">
                      {r.ticket_no}
                    </span>
                    <StatusPill status={r.ticket_status} />
                  </div>
                  <div className="mt-[3px] text-[12.5px] text-ink-soft truncate">
                    {getPlainSubject(r.subject) || <span className="text-faint">No subject</span>}
                  </div>
                  {(r.outlet_code || r.outlet_name) && (
                    <div className="mt-[2px] text-[11px] text-faint truncate">
                      <i className="ti ti-map-pin text-[11px] mr-[3px]" />
                      {[r.outlet_code, r.outlet_name].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </div>
                <i className="ti ti-corner-down-left text-[13px] text-faint/50 mt-[2px] shrink-0" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
