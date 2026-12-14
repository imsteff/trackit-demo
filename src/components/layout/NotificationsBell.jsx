import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notificationService';
import { SkeletonList } from '../common/Skeletons';

const POLL_MS = 45000;

const TYPE_ICON = {
  assigned: 'ti-user-check',
  reply:    'ti-mail',
  transfer: 'ti-arrows-exchange',
  status:   'ti-progress-check',
  priority: 'ti-flag',
};

const timeAgo = (date) => {
  const d = new Date(date);
  const s = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
};

export default function NotificationsBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef(null);

  const refreshCount = useCallback(async () => {
    try { setCount(await notificationService.count()); } catch {  }
  }, []);

  useEffect(() => {
    refreshCount();
    const id = setInterval(refreshCount, POLL_MS);
    return () => clearInterval(id);
  }, [refreshCount]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try { setItems(await notificationService.list(20)); }
    catch { setItems([]); }
    finally { setLoading(false); }
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadList();
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const openItem = async (n) => {
    setOpen(false);
    if (!n.is_read) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: 1 } : x)));
      setCount((c) => Math.max(0, c - 1));
      try { await notificationService.markRead(n.id); } catch {  }
    }
    if (n.ticket_id) navigate(`/tickets/${n.ticket_id}`);
  };

  const markAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, is_read: 1 })));
    setCount(0);
    try { await notificationService.markAllRead(); } catch { refreshCount(); }
  };

  const badge = count > 9 ? '9+' : String(count);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        aria-expanded={open}
        className="group relative w-[34px] h-[34px] rounded-[8px] flex items-center justify-center outline-none
                   text-nav-icon transition-colors duration-200
                   hover:text-white hover:bg-nav-hover active:bg-nav-pressed
                   focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
                   focus-visible:ring-offset-nav-surface"
      >
        <i className="ti ti-bell text-[19px] transition-transform duration-200 ease-out group-hover:scale-105" />
        {count > 0 && (
          <span
            className="absolute -top-[2px] -right-[2px] min-w-[16px] h-[16px] px-[3px] rounded-full
                       flex items-center justify-center text-[10px] font-bold leading-none
                       text-white bg-brand ring-2 ring-nav-surface"
          >
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[360px] max-w-[calc(100vw-24px)]
                     rounded-[12px] bg-surface border border-line shadow-2xl overflow-hidden
                     origin-top-right"
        >
          <div className="flex items-center justify-between px-4 py-[11px] border-b border-line">
            <div className="text-[13px] font-bold text-ink">Notifications</div>
            {items.some((n) => !n.is_read) && (
              <button
                type="button"
                onClick={markAll}
                className="text-[11px] font-semibold text-brand hover:underline outline-none"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[420px] scrollbar-app overflow-y-auto">
            {loading ? (
              <SkeletonList rows={5} />
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <i className="ti ti-bell-off text-[26px] text-faint" />
                <div className="mt-2 text-[12px] text-faint">You're all caught up</div>
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => openItem(n)}
                  className={
                    'relative w-full flex gap-3 pl-4 pr-[30px] py-[11px] text-left outline-none ' +
                    'border-b border-line-soft last:border-b-0 transition-colors hover:bg-line-soft ' +
                    (n.is_read ? '' : 'bg-ink/[0.035]')
                  }
                >
                  <span className="mt-[1px] w-[32px] h-[32px] rounded-full flex items-center justify-center shrink-0 bg-line-soft text-ink-soft">
                    <i className={`ti ${TYPE_ICON[n.type] || 'ti-bell'} text-[15px]`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={'block text-[12.5px] truncate ' + (n.is_read ? 'font-medium text-ink-soft' : 'font-semibold text-ink')}>{n.title}</span>
                    {n.body && <span className="block text-[11.5px] text-faint truncate mt-[1px]">{n.body}</span>}
                    <span className="block text-[10.5px] text-faint mt-[3px]">{timeAgo(n.created_at)}</span>
                  </span>
                  {!n.is_read && <span aria-hidden className="absolute top-1/2 -translate-y-1/2 right-[14px] w-[7px] h-[7px] rounded-full bg-brand" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
