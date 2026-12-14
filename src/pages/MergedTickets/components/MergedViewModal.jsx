import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogTitle } from '../../../components/ui/dialog';
import ticketService from '../../../services/ticketService';
import { decodeHtmlEntities, getPlainSubject } from '../../../utils/htmlUtils';
import { SkeletonText } from '../../../components/common/Skeletons';

export default function MergedViewModal({ ticketId, onClose }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!ticketId) return;
    setLoading(true);
    setTicket(null);
    ticketService.getTicket(ticketId)
      .then(setTicket)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [ticketId]);

  return (
    <Dialog open={!!ticketId} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        hideClose
        className="bg-white rounded-[10px] w-[min(780px,95vw)] max-h-[88vh] overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.18)]"
      >
        <div className="bg-brand px-5 py-[14px] flex items-center justify-between shrink-0">
          <DialogTitle className="text-[14px] font-bold text-white tracking-[-0.1px]">
            Portal Ticket #: {ticketId}
          </DialogTitle>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-[6px] bg-[rgba(255,255,255,0.2)] border-none text-white flex items-center justify-center hover:bg-[rgba(255,255,255,0.35)] transition-colors cursor-pointer"
          >
            <i className="ti ti-x text-[14px]" />
          </button>
        </div>

        <div className="grid flex-1 overflow-hidden" style={{ gridTemplateColumns: '1fr 260px' }}>
          <div className="border-r border-line scrollbar-app overflow-y-auto">
            {loading && <SkeletonText lines={8} className="p-5" />}
            {!loading && ticket && (
              ticket.details
                ? <div className="text-[12px] leading-relaxed overflow-x-auto" dangerouslySetInnerHTML={{ __html: decodeHtmlEntities(ticket.details) }} />
                : <div className="py-16 text-center text-[13px] text-faint">No details available.</div>
            )}
            {!loading && !ticket && (
              <div className="py-16 text-center text-[13px] text-faint">Ticket not found.</div>
            )}
          </div>

          <div className="p-5 flex flex-col gap-[10px]">
            <div className="text-[12px] font-bold text-subtle">Parent Ticket:</div>
            <div className="h-px bg-line" />
            {!loading && ticket?.merged_to ? (
              <>
                <button
                  onClick={() => { onClose(); navigate(`/tickets/${ticket.merged_to}`); }}
                  className="inline-flex items-center gap-[6px] text-[13px] font-bold text-[#2563eb] font-mono hover:text-[#1d4ed8] hover:underline transition-colors text-left cursor-pointer bg-transparent border-none p-0"
                >
                  <i className="ti ti-link text-[13px]" />
                  {ticket.merged_to}
                </button>
                {ticket.merged_to_subject && (
                  <div className="text-[12px] text-subtle leading-snug">{getPlainSubject(ticket.merged_to_subject)}</div>
                )}
                <div className="text-[11px] text-faint leading-[1.5]">Click to open the parent ticket.</div>
              </>
            ) : (
              !loading && <div className="text-[12px] text-faint">No parent ticket linked.</div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
