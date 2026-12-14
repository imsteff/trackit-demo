import Tooltip from '../../../components/common/Tooltip';

export default function PaneDivider({ collapsed, onToggle, label = 'ticket list' }) {
  return (
    <Tooltip
      label={collapsed ? `Show ${label}` : `Hide ${label}`}
      placement="right"
      className="shrink-0 self-stretch items-stretch"
    >
    <button
      type="button"
      onClick={onToggle}
      aria-label={collapsed ? `Show ${label}` : `Hide ${label}`}
      aria-expanded={!collapsed}
      className="group relative w-[9px] shrink-0 cursor-pointer outline-none
                 bg-transparent focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
    >

      <span
        aria-hidden
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-line origin-center
                   transition-[background-color,transform] duration-150 ease-out
                   group-hover:bg-brand group-hover:scale-x-[3]
                   group-active:bg-brand-hover
                   motion-reduce:transition-none"
      />

      <span
        aria-hidden
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                   flex items-center justify-center
                   w-[16px] h-[34px] rounded-full bg-surface border border-line shadow-sm
                   opacity-0 scale-90 transition-[opacity,transform] duration-150 ease-out
                   group-hover:opacity-100 group-hover:scale-100
                   group-focus-visible:opacity-100 group-focus-visible:scale-100
                   motion-reduce:transition-none"
      >
        <i
          className={`ti ${collapsed ? 'ti-chevron-right' : 'ti-chevron-left'} text-[12px] text-subtle
                      group-hover:text-brand transition-colors duration-150`}
        />
      </span>
    </button>
    </Tooltip>
  );
}
