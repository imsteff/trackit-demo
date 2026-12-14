import { useLocation } from 'react-router-dom';
import InfoHint from '../common/InfoHint';

const PAGE_META = {
  '/tickets':            { title: 'Issue Tickets',        sub: 'Open and in-progress technical reports' },
  '/merged':             { title: 'Merged Tickets',       sub: 'Tickets consolidated into one' },
  '/reports':            { title: 'Reports',              sub: 'Ticket analytics and exports' },
  '/device-replacement': { title: 'Device Replacement',   sub: 'Hardware replacement requests' },
  '/cms':                { title: 'CMS',    sub: 'Ticket categories and device catalog' },
  '/settings':           { title: 'Settings',             sub: 'SLA targets and preferences' },
};

export default function Topbar({ actions, title, sub }) {
  const { pathname } = useLocation();
  const meta = (title != null)
    ? { title, sub: sub || '' }
    : (PAGE_META[pathname] || { title: 'TrackIT', sub: '' });

  return (
    <div className="bg-surface border-b border-line px-6 py-[14px] flex items-center gap-4 shrink-0">
      <div className="flex items-center gap-[7px]">
        <div className="text-[16px] font-bold text-ink tracking-[-0.2px]">{meta.title}</div>
        {meta.sub && <InfoHint align="left" width={230}>{meta.sub}</InfoHint>}
      </div>
      {actions && <div className="ml-auto flex items-center gap-[10px]">{actions}</div>}
    </div>
  );
}
