
export const BRAND = '#fa9a21';

export const STATUS_META = {
  1:  { label: 'Waiting',          color: '#f59e0b' },
  2:  { label: 'Customer Replied', color: '#06b6d4' },
  3:  { label: 'In Progress',      color: '#3b82f6' },
  4:  { label: 'On Hold',          color: '#8b5cf6' },
  5:  { label: 'Cancelled',        color: '#ef4444' },
  6:  { label: 'Resolved',         color: '#22c55e' },
  7:  { label: 'Merged',           color: '#94a3b8' },
  8:  { label: 'For Verification', color: BRAND },
  10: { label: 'Escalated',        color: '#f43f5e' },
};

export const statusLabel = (s) => STATUS_META[s]?.label || `Status ${s}`;
export const statusColor = (s) => STATUS_META[s]?.color || '#cbd5e1';

export const CATEGORY_PALETTE = [
  '#fa9a21', '#3b82f6', '#22c55e', '#8b5cf6', '#06b6d4',
  '#f43f5e', '#eab308', '#14b8a6', '#f97316', '#6366f1',
];

export const RESOLUTION_COLORS = { sda: '#3b82f6', onsite: BRAND };
export const TREND_COLORS = { reported: '#3b82f6', resolved: '#22c55e' };

export const AXIS_TICK = { fontSize: 11, fill: '#64748b' };
export const GRID_STROKE = '#f0f2f5';

export const tooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: '1px solid #e6eaf0',
  boxShadow: '0 4px 14px rgba(15,23,42,0.08)',
};
