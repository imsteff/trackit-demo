import { useAuth } from '../../context/AuthContext';

const DEPT_LABELS = { 0: 'IT Support', 1: 'IT Projects', 2: 'Business Intelligence' };

export default function DeptBadge() {
  const { user } = useAuth();
  if (!user) return null;

  const label = DEPT_LABELS[user.dept_status] || DEPT_LABELS[0];

  return (
    <span className="inline-flex items-center gap-[6px] px-[11px] py-[5px] rounded-full text-[12px] font-semibold bg-white/20 text-white ring-1 ring-inset ring-white/30">
      <span className="w-[6px] h-[6px] rounded-full bg-white" />
      {label}
    </span>
  );
}
