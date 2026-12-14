const TONES = {
  default: 'text-ink',
  brand: 'text-brand',
  success: 'text-[#15803d]',
  danger: 'text-[#dc2626]',
};

export default function StatCard({ label, value, icon, tone = 'default', hint, loading }) {
  return (
    <div className="bg-surface border border-line rounded-[10px] px-[14px] py-[12px] flex flex-col gap-[8px]">
      <div className="flex items-center gap-[6px] text-[10px] font-bold uppercase tracking-[0.5px] text-faint">
        {icon && <i className={`ti ${icon} text-[13px]`} />}
        <span className="truncate">{label}</span>
      </div>
      {loading ? (
        <div className="h-[24px] w-[60%] rounded-[6px] bg-line-soft animate-pulse" />
      ) : (
        <div className={`text-[22px] font-bold leading-none ${TONES[tone] || TONES.default}`}>{value}</div>
      )}
      {hint && !loading && <div className="text-[11px] text-faint">{hint}</div>}
    </div>
  );
}
