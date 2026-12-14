import { useEffect, useRef, useState } from 'react';
import emailService from '../../../services/emailService';
import ticketService from '../../../services/ticketService';
import { useAppConfig } from '../../../hooks/useAppConfig';
import RecipientField from './RecipientField';
import RichEditor from './RichEditor';
import Tooltip from '../../../components/common/Tooltip';
import notify from '../../../lib/notify';

const MAX_FILES = 5;
const MAX_BYTES = 5 * 1024 * 1024;

const MAX_TOTAL_BYTES = 6 * 1024 * 1024;
const GALLERY_TYPES = ['image/jpeg', 'image/png'];

const escapeHtml = (s) => String(s || '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const readBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = reject;
  r.readAsDataURL(file);
});

const stripHtml = (html) => String(html || '')
  .replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').trim();

const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

function Toolbar({ onCommand, onPickImage, onPickFile }) {
  const btn = (icon, title, onClick) => (
    <Tooltip key={icon} label={title}>
      <button
        type="button"
        onClick={onClick}
        className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-subtle hover:bg-canvas hover:text-ink transition-colors"
      >
        <i className={`ti ${icon} text-[15px]`} />
      </button>
    </Tooltip>
  );

  return (
    <div className="flex items-center gap-1 px-1 py-[6px] border-t border-line">
      {btn('ti-bold', 'Bold', () => onCommand('bold'))}
      {btn('ti-italic', 'Italic', () => onCommand('italic'))}
      {btn('ti-underline', 'Underline', () => onCommand('underline'))}
      <span className="w-px h-[16px] bg-line mx-[2px]" />
      {btn('ti-photo', 'Insert image (saved to the gallery)', onPickImage)}
      {btn('ti-paperclip', 'Attach a file', onPickFile)}
      {btn('ti-link', 'Insert link', () => onCommand('link'))}
      {btn('ti-list', 'Bulleted list', () => onCommand('list'))}
      {btn('ti-code', 'Inline code', () => onCommand('code'))}
    </div>
  );
}

export default function Composer({ ticket, onNoteAdded, onReplySent }) {
  const appConfig = useAppConfig();
  const [tab, setTab] = useState('public');
  const [note, setNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [to, setTo] = useState([]);
  const [cc, setCc] = useState([]);
  const [showCc, setShowCc] = useState(false);
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [sentNotice, setSentNotice] = useState(null);

  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const attachIdRef = useRef(0);

  const lockedCc = appConfig?.forwarderEmail ? [appConfig.forwarderEmail] : [];
  const lockedTo = appConfig?.deptDl?.[Number(ticket?.dept_status)] || [];

  const ccVisible = showCc || cc.length > 0 || lockedCc.length > 0;

  useEffect(() => {
    const meta = ticket?.meta || [];
    const val = (key) => (meta.find((m) => m.meta_key === key)?.meta_value || '')
      .split(',').map((s) => s.trim()).filter(Boolean);

    const dept = new Set(
      (appConfig?.deptDl?.[Number(ticket?.dept_status)] || []).map((a) => a.toLowerCase()),
    );
    setTo(val('recipients').filter((a) => !dept.has(a.toLowerCase())));

    const fwd = (appConfig?.forwarderEmail || '').toLowerCase();
    setCc(val('cc').filter((a) => a.toLowerCase() !== fwd));
  }, [ticket?.ticket_no, ticket?.dept_status, appConfig?.forwarderEmail, appConfig?.deptDl]);

  const handleCommand = (cmd) => {
    const ed = editorRef.current;
    if (!ed) return;
    if (cmd === 'bold' || cmd === 'italic' || cmd === 'underline') return ed.exec(cmd);
    if (cmd === 'list') return ed.exec('insertUnorderedList');
    if (cmd === 'link') {
      const url = window.prompt('Link URL (https://…)');
      if (!url) return;
      const safe = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      const selected = window.getSelection()?.toString();
      return selected ? ed.exec('createLink', safe) : ed.insertHtml(`<a href="${escapeHtml(safe)}">${escapeHtml(safe)}</a>`);
    }
    if (cmd === 'code') {
      const selected = window.getSelection()?.toString();
      return ed.insertHtml(`<code>${escapeHtml(selected || 'code')}</code>`);
    }
  };

  const addFiles = async (fileList, gallery) => {
    setSendError(null);
    const incoming = Array.from(fileList || []);
    const next = [...attachments];
    let total = next.reduce((sum, a) => sum + a.size, 0);
    let problem = null;
    for (const f of incoming) {
      if (next.length >= MAX_FILES) { problem = `Up to ${MAX_FILES} attachments per reply.`; break; }
      if (f.size > MAX_BYTES) { problem = `"${f.name}" is larger than 5 MB.`; continue; }
      if (total + f.size > MAX_TOTAL_BYTES) { problem = 'Attachments would total more than 6 MB.'; continue; }
      if (gallery && !GALLERY_TYPES.includes(f.type)) { problem = `"${f.name}" must be a PNG or JPEG image.`; continue; }
      const content = await readBase64(f);
      total += f.size;
      next.push({ id: (attachIdRef.current += 1), name: f.name, type: f.type, size: f.size, content, gallery });
    }
    setAttachments(next);
    if (problem) setSendError(problem);
  };

  const onImagePicked = (e) => { addFiles(e.target.files, true); e.target.value = ''; };
  const onFilePicked = (e) => { addFiles(e.target.files, false); e.target.value = ''; };
  const removeAttachment = (id) => setAttachments((prev) => prev.filter((a) => a.id !== id));

  const hasText = stripHtml(body).length > 0;

  const handleSend = async () => {
    setSendError(null);
    setSentNotice(null);
    setSending(true);
    try {
      const res = await notify.promise(
        emailService.sendReply({
          ticketId: ticket.ticket_no,
          to,
          cc,
          message: body,
          attachments: attachments.map((a) => ({ name: a.name, type: a.type, content: a.content, gallery: a.gallery })),
        }),
        {
          loading: 'Sending reply…',
          success: (r) =>
            r.mode === 'dry-run'
              ? { variant: 'info', title: 'Reply logged (dry run).', description: 'Composed and logged, but not actually sent.' }
              : r.mode === 'redirected'
                ? { variant: 'info', title: 'Sent in redirect mode.', description: 'Delivered to the test address, not the recipient.' }
                : { title: 'Reply sent.', description: `Delivered to ${to.length} recipient${to.length !== 1 ? 's' : ''}.` },
          error: (err) => ({
            title: "Your reply couldn't be sent.",
            description: err?.response?.data?.message || err.message || 'Could not send the reply.',
          }),
        },
      );
      setBody('');
      editorRef.current?.clear();
      setAttachments([]);
      setSentNotice(
        res.mode === 'dry-run'
          ? 'Dry run: the reply was composed and logged, but not sent.'
          : res.mode === 'redirected'
            ? 'Sent in redirect mode: delivered to the test address, not the recipient.'
            : null,
      );
      onReplySent?.();
    } catch (err) {
      setSendError(err?.response?.data?.message || err.message || 'Could not send the reply.');
    } finally {
      setSending(false);
    }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    setAddingNote(true);
    try {
      await notify.promise(ticketService.addNote(ticket.ticket_no, note), {
        loading: 'Adding comment…',
        success: { title: 'Note added.', description: 'Saved to this ticket.' },
        error: { title: "Couldn't save your note.", description: 'Please try again.' },
      });
      setNote('');
      onNoteAdded?.();
    } catch (err) {
      console.error('[addNote]', err);
    } finally {
      setAddingNote(false);
    }
  };

  const tabBtn = (key, icon, label) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      className={`inline-flex items-center gap-[6px] px-[12px] py-[9px] text-[11px] font-bold uppercase tracking-[0.6px] border-b-2 -mb-px transition-colors ${
        tab === key ? 'border-brand text-brand' : 'border-transparent text-subtle hover:text-ink'
      }`}
    >
      <i className={`ti ${icon} text-[13px]`} />
      {label}
    </button>
  );

  return (
    <div className="bg-surface border border-line rounded-[10px] overflow-hidden">
      <div className="flex items-center gap-[2px] px-[8px] border-b border-line">
        {tabBtn('public', 'ti-corner-up-left', 'Public Reply')}
        {tabBtn('private', 'ti-lock', 'Internal Note')}
      </div>

      {tab === 'private' ? (
        <div className="p-[12px_14px]">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add an internal note (visible to your team only)..."
            rows={4}
            className="w-full text-[12px] text-ink bg-surface border border-line rounded-[7px] px-[10px] py-[8px]
                       outline-none resize-vertical min-h-[80px] placeholder:text-faint
                       focus:border-brand transition-colors"
          />
          <div className="flex items-center justify-between gap-[16px] pt-2">
            <span className="text-[10px] text-faint">Internal note for your team only. It appears under the Notes tab and is not sent to the reporter.</span>
            <button
              onClick={handleAddNote}
              disabled={addingNote || !note.trim()}
              className="inline-flex items-center gap-[6px] shrink-0 bg-brand hover:bg-brand-hover text-white rounded-[7px] px-[14px] py-[7px] text-[12px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className={`ti ${addingNote ? 'ti-loader-2 animate-spin' : 'ti-notes'} text-[13px]`} />
              {addingNote ? 'Adding…' : 'Add Note'}
            </button>
          </div>
        </div>
      ) : (
      <div className="p-[12px_14px]">
        <div className="mb-2">
          <RecipientField
            label="To"
            value={to}
            onChange={setTo}
            placeholder="recipient@email.com"
            locked={lockedTo}
            lockReason="the department distribution list, always included"
            trailing={
              !ccVisible && (
                <button
                  type="button"
                  onClick={() => setShowCc(true)}
                  className="shrink-0 mt-[7px] text-[11px] font-semibold text-subtle hover:text-brand transition-colors"
                >
                  Cc
                </button>
              )
            }
          />
        </div>
        {ccVisible && (
          <div className="mb-2">
            <RecipientField
              label="Cc"
              value={cc}
              onChange={setCc}
              placeholder="cc@email.com"
              locked={lockedCc}
              lockReason="always copied so replies come back to this ticket"
            />
          </div>
        )}
        <p className="mb-2 text-[10px] text-faint">
          Separate multiple emails with a comma, no spaces.
        </p>

        <RichEditor ref={editorRef} onChange={setBody} placeholder="Add a reply..." />
        <Toolbar
          onCommand={handleCommand}
          onPickImage={() => imageInputRef.current?.click()}
          onPickFile={() => fileInputRef.current?.click()}
        />
        <input ref={imageInputRef} type="file" accept="image/png,image/jpeg" multiple hidden onChange={onImagePicked} />
        <input ref={fileInputRef} type="file" multiple hidden onChange={onFilePicked} />

        {attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-[6px]">
            {attachments.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-[6px] max-w-full bg-canvas border border-line rounded-[6px] pl-[8px] pr-[5px] py-[4px] text-[11px] text-ink-soft"
              >
                <i className={`ti ${a.gallery ? 'ti-photo' : 'ti-paperclip'} text-[12px] text-subtle shrink-0`} />
                <span className="truncate max-w-[150px]">{a.name}</span>
                <span className="text-faint tabular-nums shrink-0">{kb(a.size)}</span>
                {a.gallery && <span className="text-[9px] font-semibold text-brand uppercase tracking-[0.4px] shrink-0">Gallery</span>}
                <button
                  type="button"
                  onClick={() => removeAttachment(a.id)}
                  aria-label={`Remove ${a.name}`}
                  className="w-[16px] h-[16px] rounded-[4px] flex items-center justify-center text-faint hover:bg-line hover:text-[#dc2626] transition-colors shrink-0"
                >
                  <i className="ti ti-x text-[11px]" />
                </button>
              </span>
            ))}
          </div>
        )}

        {sendError && (
          <p className="mt-2 text-[11.5px] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] rounded-[6px] px-[10px] py-[7px]">
            {sendError}
          </p>
        )}
        {sentNotice && (
          <p className="mt-2 text-[11.5px] text-[#7a4a00] bg-[#fff8ee] border border-brand-line rounded-[6px] px-[10px] py-[7px]">
            {sentNotice}
          </p>
        )}
        <div className="flex items-center justify-between pt-2">
          <span className="text-[10px] text-faint">
            Reply posts to the ticket's email thread.
          </span>
          <Tooltip label={to.length === 0 ? 'Add at least one To recipient' : 'Send this reply'} placement="top">
            <button
              onClick={handleSend}
              disabled={sending || !hasText || to.length === 0}
              className="inline-flex items-center gap-[6px] bg-brand hover:bg-brand-hover text-white rounded-[7px] px-[14px] py-[7px] text-[12px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className={`ti ${sending ? 'ti-loader-2 animate-spin' : 'ti-send'} text-[13px]`} />
              {sending ? 'Sending…' : 'Send Reply'}
            </button>
          </Tooltip>
        </div>
      </div>
      )}
    </div>
  );
}
