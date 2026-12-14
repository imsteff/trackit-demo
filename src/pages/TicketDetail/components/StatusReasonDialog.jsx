import { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose,
} from '@/components/ui/dialog';

const META = {
  4: {
    icon: 'ti-player-pause',
    tone: 'bg-[#8b5cf6]/12 text-[#8b5cf6]',
    title: 'Put on hold',
    description: 'Record why this ticket is on hold. The reason shows on the ticket and in reports.',
    label: 'On-hold reason',
    placeholder: 'What is this ticket waiting on?',
    cta: 'Put on hold',
  },
  5: {
    icon: 'ti-ban',
    tone: 'bg-danger/12 text-danger',
    title: 'Cancel ticket',
    description: 'Record why this ticket is being cancelled. The reason shows on the ticket and in reports.',
    label: 'Cancellation reason',
    placeholder: 'Why is this ticket being cancelled?',
    cta: 'Cancel ticket',
  },
};

export default function StatusReasonDialog({ open, onOpenChange, ticketId, status, saving, onConfirm }) {
  const [reason, setReason] = useState('');

  useEffect(() => { if (!open) setReason(''); }, [open]);

  const meta = META[status];
  if (!meta) return null;

  const submit = () => {
    const value = reason.trim();
    if (!value || saving) return;
    onConfirm(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[400px] max-w-[calc(100vw-32px)] rounded-[14px] bg-surface border border-line shadow-[0_24px_60px_rgba(15,23,42,0.25)] p-0 overflow-hidden">
        <DialogHeader className="px-[18px] pt-[16px] pb-[12px] border-b border-line-soft">
          <DialogTitle className="flex items-center gap-[8px]">
            <span className={`w-[26px] h-[26px] rounded-[7px] flex items-center justify-center ${meta.tone}`}>
              <i className={`ti ${meta.icon} text-[15px]`} />
            </span>
            {meta.title} {ticketId}
          </DialogTitle>
          <DialogDescription>{meta.description}</DialogDescription>
        </DialogHeader>

        <div className="px-[18px] py-[14px]">
          <label className="block text-[11px] font-semibold text-subtle mb-[5px]" htmlFor="srd-reason">
            {meta.label} <span className="text-danger">*</span>
          </label>
          <textarea
            id="srd-reason"
            rows={4}
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={meta.placeholder}
            className="w-full bg-canvas border border-line rounded-[7px] px-[10px] py-[7px] text-[12.5px] text-ink
                       outline-none focus:border-brand focus:bg-surface transition-colors placeholder:text-faint
                       resize-none leading-[1.5]"
          />
        </div>

        <div className="flex items-center justify-end gap-[9px] px-[18px] py-[12px] border-t border-line-soft bg-canvas">
          <DialogClose asChild>
            <button
              type="button"
              className="px-[14px] py-[8px] rounded-[8px] text-[12.5px] font-semibold text-subtle border border-line hover:bg-surface hover:text-ink transition-colors"
            >
              Close
            </button>
          </DialogClose>
          <button
            type="button"
            onClick={submit}
            disabled={!reason.trim() || saving}
            className="px-[16px] py-[8px] rounded-[8px] text-[12.5px] font-bold text-white bg-brand hover:bg-brand-hover
                       shadow-sm transition-colors disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-[6px]"
          >
            {saving && <i className="ti ti-loader-2 animate-spin text-[14px]" />}
            {saving ? 'Saving…' : meta.cta}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
