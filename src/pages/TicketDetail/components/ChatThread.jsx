import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { parseChatBody, decodeHtmlEntities } from '../../../utils/htmlUtils';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '../../../components/ui/dialog';
import AuthImage from './AuthImage';
import Tooltip from '../../../components/common/Tooltip';

const HTML_TAG_RE = /<[a-zA-Z][^>]*>/;

const THREAD_MAX_H = 'max-h-[min(55vh,620px)]';

function formatBody(decoded) {
  if (!decoded) return '';
  if (HTML_TAG_RE.test(decoded)) return decoded;
  return decoded.replace(/\r\n/g, '\n').replace(/\n/g, '<br>');
}

function initials(name) {
  return (name || '?').split(/[\s<]/).filter(Boolean)[0]?.slice(0, 2).toUpperCase() || '?';
}

function ChatMessage({ msg, isOutgoing, onView }) {
  const body = parseChatBody(msg.chat_body);
  const html = formatBody(decodeHtmlEntities(body));
  const time = msg.created_at ? dayjs(msg.created_at).format('MMM D, YYYY hh:mm A') : '';
  const attachments = Array.isArray(msg.attachments) ? msg.attachments : [];

  return (
    <div className={`flex gap-[10px] ${isOutgoing ? 'flex-row-reverse' : ''}`}>
      <div className={`w-[30px] h-[30px] rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold ${isOutgoing ? 'bg-brand text-white' : 'bg-brand-tint text-brand border border-brand-line'}`}>
        {initials(msg.created_by)}
      </div>
      <div className={`flex flex-col min-w-0 max-w-[78%] ${isOutgoing ? 'items-end' : 'items-start'}`}>
        <span className="text-[12px] font-semibold text-ink truncate max-w-[170px] leading-tight mb-[4px] px-[2px]">{msg.created_by || 'System'}</span>
        <div
          className={`text-[12px] leading-[1.6] rounded-[10px] px-[12px] py-[9px] overflow-x-auto border ${isOutgoing ? 'bg-brand text-white border-brand rounded-tr-[3px]' : 'bg-canvas text-ink-soft border-line rounded-tl-[3px]'}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {attachments.length > 0 && (
          <div className={`flex flex-wrap gap-[6px] mt-[6px] ${isOutgoing ? 'justify-end' : ''}`}>
            {attachments.map((a) => (
              <Tooltip key={a.GID} label={a.filename || 'View image'} className="max-w-full">
                <button
                  type="button"
                  onClick={() => onView(a.GID)}
                  className="inline-flex items-center gap-[6px] max-w-full bg-surface border border-line rounded-[7px]
                             pl-[8px] pr-[10px] py-[5px] text-[11px] text-ink-soft
                             hover:border-brand hover:text-brand transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <i className="ti ti-paperclip text-[12px] text-subtle shrink-0" />
                  <span className="truncate max-w-[180px]">{a.filename || 'image'}</span>
                </button>
              </Tooltip>
            ))}
          </div>
        )}
        <span className="text-[10px] text-faint whitespace-nowrap leading-tight mt-[4px] px-[2px]">{time}</span>
      </div>
    </div>
  );
}

export default function ChatThread({ chats, currentUser, onRefresh, refreshing = false }) {
  const scrollerRef = useRef(null);
  const count = chats?.length || 0;

  const [viewGID, setViewGID] = useState(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  return (
    <div className="bg-surface border border-line rounded-[10px] overflow-hidden">
      <div className="px-[14px] py-[10px] text-[11px] font-bold uppercase tracking-[0.6px] text-subtle border-b border-line flex items-center gap-[6px]">
        <i className="ti ti-mail text-[13px]" />
        Email Thread
        {count > 0 && <span className="text-faint">{count}</span>}
        {onRefresh && (
          <Tooltip label="Check the mailbox for new replies now" className="ml-auto">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-[5px] text-[10px] font-semibold
                       text-subtle hover:text-brand transition-colors disabled:opacity-50"
          >
            <i className={`ti ti-refresh text-[12px] ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking…' : 'Refresh'}
          </button>
          </Tooltip>
        )}
      </div>
      {count === 0 ? (
        <div className="px-4 py-8 text-[12px] text-faint flex items-center justify-center gap-[6px]">
          <i className="ti ti-message text-[14px]" />
          No messages yet for this ticket.
        </div>
      ) : (
        <div
          ref={scrollerRef}

          className={`p-[14px] flex flex-col gap-[16px] overflow-y-auto overscroll-contain
                      scrollbar-app ${THREAD_MAX_H}`}
        >
          {chats.map(msg => (
            <ChatMessage
              key={msg.chat_id}
              msg={msg}

              isOutgoing={Number(msg.message_id) === 0}
              onView={setViewGID}
            />
          ))}
        </div>
      )}

      <Dialog open={viewGID != null} onOpenChange={(open) => { if (!open) setViewGID(null); }}>
        <DialogContent
          hideClose
          overlayClassName="bg-black/70"
          className="max-w-[92vw] max-h-[90vh] p-0 bg-transparent shadow-none border-none"
        >
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          <DialogClose
            aria-label="Close"
            className="fixed top-4 right-4 w-[34px] h-[34px] rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <i className="ti ti-x text-[18px]" />
          </DialogClose>
          {viewGID != null && (
            <AuthImage
              path={`/email/gallery/image/${viewGID}`}
              alt=""
              className="max-w-[92vw] max-h-[90vh] object-contain rounded-[8px]"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
