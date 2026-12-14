import { useEffect } from 'react';

const COPY = {
  403: {
    icon: 'ti-arrow-right-circle',
    title: 'This ticket has moved',
    body: 'It was transferred to another department and is no longer in your queue.',
  },
  404: {
    icon: 'ti-file-off',
    title: 'Ticket not found',
    body: 'It may have been merged or removed.',
  },
  default: {
    icon: 'ti-alert-circle',
    title: "Couldn't load this ticket",
    body: '',
  },
};

export default function TicketUnavailable({ ticketId, status, message, onBack, onEnter }) {
  const copy = COPY[status] || COPY.default;

  useEffect(() => { onEnter?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex-1 flex items-center justify-center p-6 animate-detail-in motion-reduce:animate-none">
      <div className="w-full max-w-[360px] flex flex-col items-center text-center gap-[10px]">
        <div className="w-[44px] h-[44px] rounded-full bg-canvas border border-line flex items-center justify-center">
          <i className={`ti ${copy.icon} text-[20px] text-subtle`} />
        </div>
        <div className="text-[14px] font-semibold text-ink">{copy.title}</div>
        {ticketId && (
          <div className="text-[12px] font-mono font-bold tracking-[0.2px] text-brand">{ticketId}</div>
        )}
        <p className="text-[12.5px] text-subtle leading-[1.55]">{copy.body || message}</p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mt-[6px] inline-flex items-center gap-[6px] px-[14px] py-[7px] rounded-[7px] bg-brand text-white text-[12px] font-semibold hover:bg-brand-hover transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <i className="ti ti-arrow-left text-[13px]" />
            Back to queue
          </button>
        )}
      </div>
    </div>
  );
}
