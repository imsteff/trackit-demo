import { useAuth } from '../../context/AuthContext';

const ALL_CHIP  = { label: 'All',         value: '',       icon: 'ti-list' };
const P1_CHIP   = { label: 'P1 Only',     value: 'p1',     icon: 'ti-alert-triangle' };

// for IT Support: In Progress splits into SDA and On-site, matching the status column
const IT_CHIPS = [
  { label: 'SDA',     value: 'sda',    icon: 'ti-loader' },
  { label: 'On-site', value: 'onsite', icon: 'ti-map-pin' },
];
const DEFAULT_CHIPS = [
  { label: 'Waiting',     value: '1', icon: 'ti-clock' },
  { label: 'In Progress', value: '3', icon: 'ti-loader' },
];

export default function FilterBar({ search, onSearch, statusFilter, onStatusFilter, showPriority = true }) {
  const { isIT } = useAuth();
  const filters = [ALL_CHIP, ...(isIT ? IT_CHIPS : DEFAULT_CHIPS), ...(showPriority ? [P1_CHIP] : [])];
  return (
    <div className="bg-surface border border-line rounded-[10px] px-4 py-3 mb-[14px] flex items-center gap-[10px] flex-wrap">
      <div className="relative flex-1 min-w-[180px]">
        <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-faint text-[15px]" />
        <input
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search ticket ID, subject, assignee..."
          autoComplete="off"
          className="w-full bg-canvas border border-line rounded-[7px] py-[7px] pl-8 pr-[32px] text-ink-soft text-[13px] outline-none focus:border-brand focus:bg-surface placeholder:text-faint"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch('')}
            aria-label="Clear search"
            className="absolute right-[8px] top-1/2 -translate-y-1/2 w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-faint hover:text-ink hover:bg-line-soft transition-colors"
          >
            <i className="ti ti-x text-[12px]" />
          </button>
        )}
      </div>
      <div className="w-px h-6 bg-line" />
      {filters.map(f => (
        <button
          key={f.value}
          onClick={() => onStatusFilter(f.value)}
          className={
            'bg-canvas border rounded-[6px] px-3 py-[6px] text-[12px] flex items-center gap-[5px] font-medium whitespace-nowrap transition-all ' +
            (statusFilter === f.value
              ? 'border-brand text-brand bg-brand-tint'
              : 'border-line text-subtle hover:border-faint hover:text-ink-soft')
          }
        >
          <i className={`ti ${f.icon} text-[13px]`} />
          {f.label}
        </button>
      ))}
    </div>
  );
}
