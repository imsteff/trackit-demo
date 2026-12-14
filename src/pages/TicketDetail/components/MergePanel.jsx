import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ticketService from '../../../services/ticketService';
import { getPlainSubject } from '../../../utils/htmlUtils';
import Tooltip from '../../../components/common/Tooltip';
import notify from '../../../lib/notify';

export default function MergePanel({ ticket, onUpdated }) {
  const [mergeId, setMergeId] = useState('');
  const [merging, setMerging] = useState(false);
  const navigate = useNavigate();

  const handleMerge = async () => {
    const id = mergeId.trim();
    if (!id) return;
    if (!window.confirm(`Merge ticket ${ticket.ticket_no} into ${id}?\n\nYou can undo this later from the Merged Tickets page.`)) return;
    setMerging(true);
    try {
      await notify.promise(ticketService.mergeTicket(ticket.ticket_no, id), {
        loading: `Merging into ${id}…`,
        success: { variant: 'merge', title: `Merged into ${id}.`, description: `${ticket.ticket_no} is now tracked under ${id}.` },
        error: (err) => ({
          title: "Couldn't merge the ticket.",
          description: err?.response?.data?.message || `Couldn't merge into ${id}. Check the ticket number and try again.`,
        }),
      });
      onUpdated();
      setMergeId('');
    } catch (err) {
      console.error(err);
    } finally {
      setMerging(false);
    }
  };

  return (
    <div className="pt-1">
      <div className="pb-[9px] mb-[9px] border-b border-line-soft">
        <span className="text-[10px] font-semibold text-faint uppercase tracking-[0.5px]">Merged into</span>
        {ticket.merged_to ? (
          <Tooltip label="Open parent ticket" className="w-full">
          <button
            onClick={() => navigate(`/tickets/${ticket.merged_to}`)}
            className="group mt-[4px] w-full text-left rounded-[8px] border border-line bg-canvas px-[10px] py-[8px]
                       hover:border-brand-line hover:bg-brand-tint/40
                       transition-[border-color,background-color] duration-150"
          >
            <div className="flex items-center gap-[6px]">
              <i className="ti ti-link text-[13px] text-[#2563eb] shrink-0" />
              <span className="text-[12px] font-semibold text-[#2563eb] group-hover:underline">{ticket.merged_to}</span>
              <span className="flex-1" />
              <i className="ti ti-chevron-right text-[12px] text-faint shrink-0" />
            </div>
            {ticket.merged_to_subject && (
              <p className="text-[11.5px] text-ink-soft leading-snug mt-[4px] line-clamp-2">
                {getPlainSubject(ticket.merged_to_subject)}
              </p>
            )}
          </button>
          </Tooltip>
        ) : (
          <p className="mt-[3px] text-[12px] text-faint">None</p>
        )}
      </div>

      <label className="block text-[11px] font-semibold text-subtle mb-[5px]">
        Merge THIS ticket into (Parent Portal ID)
      </label>
          <input
            type="text"
            placeholder="e.g. TKT-100240"
            value={mergeId}
            onChange={(e) => setMergeId(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleMerge(); }}
            className="w-full rounded-[6px] border border-line bg-canvas px-[10px] py-[7px]
                       text-[12px] text-ink placeholder:text-faint outline-none
                       transition-[border-color,background-color,box-shadow] duration-150
                       focus:bg-surface focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
          />
          <button
            onClick={handleMerge}
            disabled={merging || !mergeId.trim()}
            className="w-full mt-[8px] rounded-[6px] bg-brand hover:bg-brand-hover text-white
                       py-[8px] text-[12px] font-semibold
                       transition-[background-color,opacity] duration-150
                       disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {merging ? 'Merging…' : 'Merge ticket'}
          </button>
      <p className="text-[10px] text-faint mt-[6px] leading-snug">
        One at a time. Merged tickets can be unmerged from the Merged Tickets page.
      </p>
    </div>
  );
}
