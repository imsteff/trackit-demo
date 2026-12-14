import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';

export default function AppLayout() {
  return (
    <div className="flex flex-col h-screen min-h-[640px] font-sans text-[13px] bg-canvas text-ink-soft overflow-hidden">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden bg-nav-surface">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-canvas rounded-tl-[14px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
