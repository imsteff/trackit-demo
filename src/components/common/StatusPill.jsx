const STATUS_MAP = {
  1:  { label: 'Waiting',     cls: 'bg-[#fffbeb] text-[#b45309] dark:bg-[#352a10] dark:text-[#fbbf24]',  dot: 'bg-[#f59e0b]' },
  2:  { label: 'Customer Replied', cls: 'bg-[#ecfeff] text-[#0e7490] dark:bg-[#0c2a30] dark:text-[#22d3ee]', dot: 'bg-[#06b6d4]' },
  3:  { label: 'In Progress', cls: 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-[#16233a] dark:text-[#60a5fa]',  dot: 'bg-[#3b82f6]' },
  4:  { label: 'On Hold',     cls: 'bg-[#f5f3ff] text-[#6d28d9] dark:bg-[#221a38] dark:text-[#a78bfa]',  dot: 'bg-[#8b5cf6]' },
  5:  { label: 'Cancelled',   cls: 'bg-[#fef2f2] text-[#dc2626] dark:bg-[#361717] dark:text-[#f87171]',  dot: 'bg-[#ef4444]' },
  6:  { label: 'Resolved',    cls: 'bg-[#f0fdf4] text-[#15803d] dark:bg-[#12271a] dark:text-[#4ade80]',  dot: 'bg-[#22c55e]' },
  7:  { label: 'Merged',      cls: 'bg-[#f8fafc] text-[#64748b] dark:bg-[#1e242e] dark:text-[#9aa4b2]',  dot: 'bg-[#94a3b8]' },
  8:  { label: 'For Verification', cls: 'bg-[#fff8ee] text-brand dark:bg-brand-tint',  dot: 'bg-brand' },
  10: { label: 'Escalated',   cls: 'bg-[#fef2f2] text-[#dc2626] dark:bg-[#361717] dark:text-[#f87171]',  dot: 'bg-[#ef4444]' },
};

const ONSITE = { label: 'On-site', cls: 'bg-[#fef2f2] text-[#dc2626] dark:bg-[#361717] dark:text-[#f87171]', dot: 'bg-[#ef4444]' };

// for IT Support only: In Progress + resolution type On-site reads as On-site, matching v1
const isOnsite = (status, resolutionType, deptStatus) =>
  Number(deptStatus) === 0 && Number(status) === 3 && Number(resolutionType) === 1;

export const statusLabel = (status, resolutionType, deptStatus) =>
  isOnsite(status, resolutionType, deptStatus)
    ? ONSITE.label
    : (STATUS_MAP[status]?.label || (status != null ? String(status) : ''));

export default function StatusPill({ status, resolutionType, deptStatus }) {
  const s = isOnsite(status, resolutionType, deptStatus)
    ? ONSITE
    : (STATUS_MAP[status] || { label: 'Unknown', cls: 'bg-[#f8fafc] text-[#94a3b8] dark:bg-[#1e242e] dark:text-[#9aa4b2]', dot: 'bg-[#cbd5e1]' });
  return (
    <span className={`inline-flex items-center gap-[5px] px-[9px] py-[3px] rounded-full text-[11px] font-semibold ${s.cls}`}>
      <span className={`w-[5px] h-[5px] rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
