export const contentCls =
  'text-[12.5px] text-ink-soft leading-[1.65] break-words ' +
  '[&_p]:mb-[8px] [&_p:last-child]:mb-0 ' +
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-[8px] [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-[8px] ' +
  '[&_li]:mb-[3px] [&_a]:text-brand [&_a]:underline [&_strong]:font-semibold [&_strong]:text-ink ' +
  '[&_code]:font-mono [&_code]:text-[11.5px] [&_code]:bg-canvas [&_code]:rounded-[4px] [&_code]:px-[4px] [&_code]:py-[1px] ' +
  '[&_img]:max-w-full [&_img]:rounded-[6px] [&_img]:my-[6px]';

const P_META = {
  P1: { label: 'High', cls: 'bg-[#fef2f2] text-[#dc2626] dark:bg-[#3a1616] dark:text-[#f87171]', dot: 'bg-[#dc2626] dark:bg-[#f87171]' },
  P2: { label: 'Medium', cls: 'bg-[#fffbeb] text-[#d97706] dark:bg-[#3a2c10] dark:text-[#fbbf24]', dot: 'bg-[#d97706] dark:bg-[#fbbf24]' },
  P3: { label: 'Low', cls: 'bg-[#f1f5f9] text-[#64748b] dark:bg-[#1e242e] dark:text-[#9aa4b2]', dot: 'bg-[#94a3b8]' },
};

const initials = (name) => {
  const s = (name || '').trim();
  if (!s) return '?';
  const parts = s.split(/[\s@._-]+/).filter(Boolean);
  const two = parts.length > 1 ? parts[0][0] + parts[1][0] : s.slice(0, 2);
  return two.toUpperCase();
};

export function CardShell({ icon = 'ti-ticket', label, badge, isAdmin, onEdit, children }) {
  return (
    <div className="bg-surface border border-line rounded-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.06)] overflow-hidden">
      <div className="flex items-center justify-between gap-[10px] px-[16px] py-[12px]
                      border-b border-line bg-surface">
        <div className="flex items-center gap-[11px] min-w-0">
          <span className="shrink-0 w-[34px] h-[34px] rounded-[9px] bg-brand text-white
                           flex items-center justify-center shadow-[0_1px_2px_rgba(242,121,0,0.35)]">
            <i className={`ti ${icon} text-[17px]`} />
          </span>
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-ink truncate leading-tight">{label}</div>
            <div className="text-[9.5px] font-semibold uppercase tracking-[0.7px] text-faint leading-tight mt-[1px]">
              Ticket details
            </div>
          </div>
        </div>
        <div className="flex items-center gap-[8px] shrink-0">
          {badge}
          {isAdmin && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-[5px] text-[11.5px] font-semibold text-brand
                         border border-brand-line bg-surface/70 hover:bg-brand-tint rounded-[8px] px-[11px] py-[6px] transition-colors"
            >
              <i className="ti ti-pencil text-[12px]" /> Edit
            </button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

export function PriorityTag({ priority }) {
  const p = (priority || 'P3').replace(/[\[\]]/g, '');
  const m = P_META[p] || P_META.P3;
  return (
    <span className={`inline-flex items-center gap-[6px] rounded-full px-[10px] py-[4px] text-[11px] font-bold ${m.cls}`}>
      <span className={`w-[6px] h-[6px] rounded-full ${m.dot}`} />
      {p} · {m.label}
    </span>
  );
}

export function MetaChip({ icon, children }) {
  if (!children) return null;
  return (
    <span className="inline-flex items-center gap-[6px] bg-canvas border border-line rounded-full px-[10px] py-[4px]
                     text-[11px] font-medium text-ink-soft max-w-full">
      <i className={`ti ${icon} text-[12px] text-subtle shrink-0`} />
      <span className="truncate">{children}</span>
    </span>
  );
}

export function MetaGrid({ items }) {
  const rows = (items || []).filter((it) => it && it.value);
  if (rows.length === 0) return null;
  const odd = rows.length % 2 === 1;
  return (
    <div className="px-[16px] pt-[14px] pb-[14px]">
      <div className="grid grid-cols-1 sm:grid-cols-2 rounded-[9px] overflow-hidden border border-line-soft bg-canvas">
        {rows.map((it, i) => {
          const spanLast = odd && i === rows.length - 1;
          const cls = [
            'px-[12px] py-[9px] min-w-0 bg-canvas border-line-soft',
            i === 1 ? 'border-t sm:border-t-0' : i >= 2 ? 'border-t' : '',
            spanLast ? 'sm:col-span-2' : i % 2 === 0 ? 'sm:border-r' : '',
          ].filter(Boolean).join(' ');
          return (
            <div key={it.label} className={cls}>
              <div className="text-[9.5px] text-faint uppercase tracking-[0.6px] font-semibold mb-[2px]">{it.label}</div>
              <div className="text-[12px] font-medium text-ink break-words">{it.value}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Reporter({ name, prefix = 'Reported by' }) {
  return (
    <div className="flex items-center gap-[9px]">
      <span className="shrink-0 w-[28px] h-[28px] rounded-full bg-brand-tint
                       border border-brand-line flex items-center justify-center text-[10px] font-bold text-brand">
        {initials(name)}
      </span>
      <div className="min-w-0">
        <div className="text-[9.5px] text-faint uppercase tracking-[0.6px] font-semibold">{prefix}</div>
        <div className="text-[12px] font-semibold text-ink truncate">{name || '—'}</div>
      </div>
    </div>
  );
}

export function Hero({ title, chips, reporter }) {
  return (
    <div className="px-[16px] pt-[15px] pb-[14px]">
      <h3 className="text-[15.5px] font-bold text-ink leading-snug mb-[11px]">
        {title || <span className="text-faint font-semibold">Untitled ticket</span>}
      </h3>
      {chips?.length > 0 && (
        <div className="flex flex-wrap items-center gap-[7px] mb-[13px]">{chips}</div>
      )}
      {reporter && (
        <div className="pt-[12px] border-t border-line-soft">{reporter}</div>
      )}
    </div>
  );
}

export function Section({ icon = 'ti-align-left', title, html, flush = false }) {
  return (
    <div className={`px-[16px] py-[14px] ${flush ? '' : 'border-t border-line-soft'}`}>
      <div className="flex items-center gap-[8px] mb-[9px]">
        <span className="w-[22px] h-[22px] rounded-[6px] bg-brand-tint text-brand flex items-center justify-center shrink-0">
          <i className={`ti ${icon} text-[12px]`} />
        </span>
        <h4 className="text-[11px] font-bold uppercase tracking-[0.6px] text-ink-soft">{title}</h4>
      </div>
      <div className="rounded-[9px] bg-canvas/70 border border-line-soft px-[13px] py-[11px]">
        {html
          ? <div className={contentCls} dangerouslySetInnerHTML={{ __html: html }} />
          : <p className="text-[12px] text-faint italic">Not provided.</p>}
      </div>
    </div>
  );
}

export function EmailPaper({ html }) {
  return (
    <div className="p-[14px]">
      <div className="rounded-[10px] border border-line bg-white overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        <div className="flex items-center gap-[6px] px-[12px] py-[8px] border-b border-[#eef1f4] bg-[#f8fafc]">
          <i className="ti ti-mail text-[13px] text-[#94a3b8]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.6px] text-[#64748b]">Original report</span>
        </div>
        <div
          className="text-[#1e293b] p-[13px] overflow-x-auto text-[12px] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

export function EmptyState({ children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-[9px] px-4 py-[38px] text-center">
      <span className="w-[40px] h-[40px] rounded-full bg-canvas text-faint flex items-center justify-center">
        <i className="ti ti-file-off text-[18px]" />
      </span>
      <span className="text-[12.5px] text-subtle">{children}</span>
    </div>
  );
}
