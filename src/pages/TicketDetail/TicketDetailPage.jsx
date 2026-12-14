import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTicket } from '../../hooks/useTickets';
import { useNotes } from '../../hooks/useNotes';
import { useAuth } from '../../context/AuthContext';
import TicketTopbar from './components/TicketTopbar';
import TicketTabs from './components/TicketTabs';
import ItSupportCard from './components/ItSupportCard';
import HelpdeskCard from './components/HelpdeskCard';
import EditDetailsSheet from './components/EditDetailsSheet';
import Composer from './components/Composer';
import ChatThread from './components/ChatThread';
import NotesDrawer from './components/NotesDrawer';
import MetaRail from './components/MetaRail';
import TicketUnavailable from './components/TicketUnavailable';
import ScrollArea from '../../components/common/ScrollArea';
import { SkeletonTicketDetail } from '../../components/common/Skeletons';
import emailService from '../../services/emailService';

const THREAD_AUTO_REFRESH_MS = 10000;

export default function TicketDetailPage({ ticketId: ticketIdProp, embedded = false, onTicketChanged }) {
  const routeParams = useParams();
  const ticketId = ticketIdProp ?? routeParams.ticketId;
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { ticket, loading, error, errorStatus, refetch, refresh } = useTicket(ticketId);

  const handleUpdated = async () => {
    await refetch();
    onTicketChanged?.();
  };

  const backToQueue = () => {
    onTicketChanged?.();
    navigate('/tickets');
  };
  const { notes, reload: reloadNotes } = useNotes(ticketId);
  const [activeTab, setActiveTab] = useState('details');
  const [refreshingThread, setRefreshingThread] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleRefreshThread = async () => {
    setRefreshingThread(true);
    try {
      await emailService.refreshThread(ticketId, true);

      await refresh();
    } catch (err) {
      console.error('[refreshThread]', err);
    } finally {
      setRefreshingThread(false);
    }
  };

  const autoRef = useRef({ inFlight: false });
  const latest = useRef({ ticketId, refresh, refreshingThread });
  latest.current = { ticketId, refresh, refreshingThread };

  useEffect(() => {
    if (!ticketId) return undefined;
    let cancelled = false;
    const tick = async () => {
      if (cancelled || document.hidden || autoRef.current.inFlight || latest.current.refreshingThread) return;
      autoRef.current.inFlight = true;
      try {
        await emailService.refreshThread(latest.current.ticketId);
        if (!cancelled) await latest.current.refresh();
      } catch {
        // silent: background sync, surface nothing to the agent
      } finally {
        autoRef.current.inFlight = false;
      }
    };
    tick();
    const id = setInterval(tick, THREAD_AUTO_REFRESH_MS);
    const onVisible = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ticketId]);

  if (loading) {
    return <SkeletonTicketDetail />;
  }

  if (error || !ticket) {
    return (
      <TicketUnavailable
        ticketId={ticketId}
        status={error ? errorStatus : 404}
        message={error || 'Ticket not found.'}
        onBack={backToQueue}
        onEnter={onTicketChanged}
      />
    );
  }

  const isIT = ticket.dept_status === 0;
  const priority = (ticket.helpdesk?.priority || 'P3').replace(/[\[\]]/g, '');
  const chats = ticket.chats || [];

  return (
    <div key={ticket.ticket_no} className="flex h-full overflow-hidden animate-detail-in motion-reduce:animate-none">
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <TicketTopbar
          ticket={ticket}
          priority={priority}
          embedded={embedded}
          rightSlot={
            <NotesDrawer
              notes={notes}
              currentUser={user?.name}
              ticketId={ticket.ticket_no}
              onUpdated={reloadNotes}
            />
          }
        />
        <TicketTabs activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'details' ? (
          <div className="flex-1 min-h-0 flex p-[16px_24px] overflow-hidden">
            <ScrollArea className="flex-1 min-w-0">
              <div className="flex flex-col gap-[14px] pb-[8px]">
                {isIT
                  ? <ItSupportCard ticket={ticket} isAdmin={isAdmin} onEdit={() => setEditOpen(true)} />
                  : <HelpdeskCard ticket={ticket} isAdmin={isAdmin} onEdit={() => setEditOpen(true)} />}
                <Composer ticket={ticket} onNoteAdded={reloadNotes} onReplySent={handleUpdated} />
                <ChatThread
                  chats={chats}
                  currentUser={user}
                  onRefresh={handleRefreshThread}
                  refreshing={refreshingThread}
                />
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[13px] text-faint">— in dev</div>
        )}
      </div>

      <MetaRail ticket={ticket} user={user} priority={priority} onUpdated={handleUpdated} onTransferred={backToQueue} />

      <EditDetailsSheet open={editOpen} onOpenChange={setEditOpen} ticket={ticket} onSaved={handleUpdated} />
    </div>
  );
}
