const ALIGN = {
  right: 'right-0',
  left: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
};

export default function InfoHint({ children, width = 212, focusable = true, align = 'right' }) {
  return (
    <span className="group/hint relative inline-flex">
      <i
        tabIndex={focusable ? 0 : undefined}
        aria-label="More info"
        className="ti ti-info-circle text-[16px] text-faint hover:text-subtle cursor-pointer outline-none
                   focus-visible:text-subtle"
      />
      <span
        role="tooltip"
        style={{ width }}
        className={`pointer-events-none absolute top-[20px] z-40 rounded-[8px] ${ALIGN[align] || ALIGN.right}
                   border border-white/10 bg-[#1e293b] dark:bg-[#2a313d] px-[10px] py-[8px]
                   text-[11px] leading-[1.55] text-white
                   shadow-lg opacity-0 transition-opacity duration-150
                   group-hover/hint:opacity-100 group-focus-within/hint:opacity-100`}
      >
        {children}
      </span>
    </span>
  );
}
