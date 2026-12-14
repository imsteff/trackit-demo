// One selectable entry in the Ticket Views panel (built-in view, saved view
// or group). Renders the icon, label and optional count badge.
export default function ViewItem({ view, active, count, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(view.key)}
      aria-current={active ? 'page' : undefined}
      className={
        'group relative w-full flex items-center gap-[9px] pl-[13px] pr-[10px] py-[7px] rounded-[7px] ' +
        'text-[12.5px] outline-none transition-colors duration-150 ' +
        'focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset ' +
        (active
          ? 'bg-brand text-white font-bold shadow-sm'
          : 'text-ink-soft font-medium hover:bg-surface hover:text-ink')
      }
    >
      <i className={`ti ${view.icon} text-[14px] ${active ? 'text-white' : 'text-subtle group-hover:text-ink'}`} />
      <span className="truncate">{view.label}</span>
      {count != null && (
        <span
          className={
            'ml-auto shrink-0 text-[10.5px] font-bold tabular-nums rounded-[6px] min-w-[21px] text-center px-[6px] py-[2.5px] ' +
            (active
              ? 'bg-[#A85704] text-white shadow-[0_1px_3px_rgba(0,0,0,0.28)]'
              : 'bg-surface text-ink shadow-[0_1px_2.5px_rgba(15,23,42,0.13)]')
          }
        >
          {count > 999 ? count.toLocaleString() : count}
        </span>
      )}
    </button>
  );
}
