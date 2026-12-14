const base =
  'min-w-[28px] h-[28px] px-[6px] rounded-[6px] border text-[12px] font-medium flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const inactive = 'border-line bg-surface text-subtle hover:enabled:border-brand hover:enabled:text-brand';
const active = 'border-brand bg-brand text-white font-bold';

const buildPages = (page, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push('…');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push('…');
  pages.push(totalPages);
  return pages;
};

export default function Pagination({ page, total, limit, onChange }) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center gap-[4px]">
      <button className={`${base} ${inactive}`} onClick={() => onChange(page - 1)} disabled={page === 1}>
        <i className="ti ti-chevron-left" />
      </button>
      {buildPages(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="min-w-[20px] h-[28px] flex items-center justify-center text-[12px] text-faint select-none">…</span>
        ) : (
          <button
            key={p}
            className={`${base} ${p === page ? active : inactive}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}
      <button className={`${base} ${inactive}`} onClick={() => onChange(page + 1)} disabled={page === totalPages}>
        <i className="ti ti-chevron-right" />
      </button>
    </div>
  );
}
