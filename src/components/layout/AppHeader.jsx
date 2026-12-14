import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import brandMark from '../../assets/trackit-mark.svg';
import DeptBadge from './DeptBadge';
import NotificationsBell from './NotificationsBell';
import Tooltip from '../../components/common/Tooltip';
import GlobalSearch from './GlobalSearch';

export default function AppHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const name = user?.name || user?.uname || 'User';
  const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  const role = user?.role || 'Staff';

  const isTicketDetail = /^\/tickets\/[^/]+$/.test(pathname);

  return (
    <header className="relative h-[54px] shrink-0 z-40 flex items-center gap-4 px-4 bg-nav-surface">

      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/[0.07]" />

      <div className="flex items-center gap-[10px] shrink-0">
        <img src={brandMark} alt="" aria-hidden className="w-[26px] h-[26px] object-contain shrink-0" />
        <Tooltip label="TrackIT: IT issue tracking (demo)" placement="bottom" className="min-w-0">
          <span className="min-w-0 leading-none">
            <span className="block text-white font-bold text-[16px] tracking-[-0.3px] whitespace-nowrap">TrackIT</span>

            <span className="hidden lg:block mt-[3px] text-[10px] font-medium tracking-[0.01em]
                             text-nav-icon whitespace-nowrap">
              IT Issue Tracking
            </span>
          </span>
        </Tooltip>
      </div>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-[14px] shrink-0">
        <NotificationsBell />
        {!isTicketDetail && <DeptBadge />}
        <button
          type="button"
          className="group flex items-center gap-[9px] rounded-[8px] px-1.5 py-1 outline-none
                     transition-colors duration-200
                     hover:bg-nav-hover active:bg-nav-pressed
                     focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
                     focus-visible:ring-offset-nav-surface"
        >
          <span
            className="w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0
                       text-[11px] font-bold text-white
                       bg-brand/25 ring-1 ring-inset ring-brand/60
                       transition-transform duration-200 ease-out group-hover:scale-105"
          >
            {initials}
          </span>
          <span className="leading-tight hidden sm:block text-left">

            <span className="block text-[12px] font-semibold text-white truncate max-w-[180px]">{name}</span>
            <span className="block text-[10px] text-nav-icon truncate capitalize">{role}</span>
          </span>
        </button>
      </div>
    </header>
  );
}
