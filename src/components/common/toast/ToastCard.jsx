import { toast } from 'sonner';

const VARIANTS = {
  success: { icon: 'ti-circle-check', tone: 'text-emerald-500 bg-emerald-500/10' },
  error:   { icon: 'ti-alert-triangle', tone: 'text-danger bg-danger/10' },
  info:    { icon: 'ti-info-circle', tone: 'text-brand bg-brand/10' },
  sync:    { icon: 'ti-refresh', tone: 'text-brand bg-brand/10', spin: true },
  merge:   { icon: 'ti-git-merge', tone: 'text-violet-500 bg-violet-500/10' },
  upload:  { icon: 'ti-cloud-upload', tone: 'text-brand bg-brand/10' },
};

export default function ToastCard({ id, variant = 'info', title, description, meta, action }) {
  const v = VARIANTS[variant] || VARIANTS.info;
  return (
    <div className="w-[360px] max-w-[calc(100vw-32px)] flex items-start gap-[12px] rounded-[12px] border border-line bg-surface px-[14px] py-[12px] shadow-[0_8px_28px_-6px_rgba(0,0,0,0.28)]">
      <div className={`mt-[1px] w-[30px] h-[30px] shrink-0 rounded-full flex items-center justify-center ${v.tone}`}>
        <i className={`ti ${v.icon} text-[16px] ${v.spin ? 'animate-spin' : ''}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-ink leading-tight">{title}</div>
        {description && <div className="text-[12px] text-faint mt-[3px] leading-snug">{description}</div>}
        {meta && <div className="text-[11px] text-subtle mt-[7px] font-semibold uppercase tracking-[0.4px]">{meta}</div>}
        {action && (
          <button
            onClick={() => { action.onClick?.(); toast.dismiss(id); }}
            className="mt-[9px] text-[12px] font-semibold text-brand hover:text-brand-hover transition-colors"
          >
            {action.label}
          </button>
        )}
      </div>
      <button
        onClick={() => toast.dismiss(id)}
        aria-label="Dismiss"
        className="shrink-0 -mr-[2px] -mt-[1px] w-[20px] h-[20px] flex items-center justify-center rounded-[6px] text-faint hover:text-ink hover:bg-canvas transition-colors"
      >
        <i className="ti ti-x text-[13px]" />
      </button>
    </div>
  );
}
