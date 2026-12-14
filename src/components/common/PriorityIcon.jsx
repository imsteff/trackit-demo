import Tooltip from './Tooltip';

const META = {
  P1: { cls: 'text-[#dc2626]', icon: 'ti-chevrons-up', label: 'High' },
  P2: { cls: 'text-[#d97706]', icon: 'ti-equal', label: 'Medium' },
  P3: { cls: 'text-[#64748b]', icon: 'ti-chevron-down', label: 'Low' },
};

export default function PriorityIcon({ priority, size = 15 }) {
  const key = (priority || 'P3').replace(/[\[\]]/g, '').toUpperCase();
  const meta = META[key] || META.P3;
  return (
    <Tooltip label={`${meta.label} priority`}>
      <i
        className={`ti ${meta.icon} ${meta.cls} shrink-0 leading-none`}
        style={{ fontSize: size }}
        aria-label={`${meta.label} priority`}
      />
    </Tooltip>
  );
}
