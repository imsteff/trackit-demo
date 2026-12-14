import { useState } from 'react';
import ticketService from '../../../services/ticketService';
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetClose } from '../../../components/ui/sheet';
import Tooltip from '../../../components/common/Tooltip';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function NoteItem({ note, currentUser, ticketId, onUpdated }) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(note.note_body);
  const [saving, setSaving] = useState(false);

  const canEdit = !currentUser || note.created_by === currentUser;

  const handleSave = async () => {
    if (!body.trim()) return;
    setSaving(true);
    try {
      await ticketService.updateNote(ticketId, note.note_id, body);
      onUpdated();
      setEditing(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="bg-brand-tint border border-brand-line/60 rounded-[8px] px-[12px] py-[9px]">
      {editing ? (
        <>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border border-line rounded-[6px] px-[8px] py-[6px] text-[12px] text-ink bg-surface outline-none focus:border-brand transition-colors resize-vertical min-h-[70px]"
          />
          <div className="flex gap-[6px] mt-[5px]">
            <button onClick={handleSave} disabled={saving}
              className="flex-1 bg-brand hover:bg-brand-hover text-white rounded-[6px] py-[6px] text-[11px] font-semibold transition-colors disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => { setBody(note.note_body); setEditing(false); }}
              className="flex-1 bg-line-soft hover:bg-line text-subtle rounded-[6px] py-[6px] text-[11px] font-semibold transition-colors">
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-[6px] mb-1">
            <i className="ti ti-lock text-brand text-[11px]" />
            <span className="text-[10px] font-semibold text-brand uppercase tracking-[0.5px]">Internal Note</span>
          </div>
          <p className="text-[12px] text-ink-soft leading-relaxed whitespace-pre-wrap">{note.note_body}</p>
          <div className="flex items-center justify-between mt-[5px]">
            <span className="text-[10px] text-faint">
              {note.created_by && <span className="font-medium text-subtle">{note.created_by}</span>}
              {note.created_at && <> &middot; {formatDate(note.created_at)}</>}
            </span>
            {canEdit && (
              <button onClick={() => setEditing(true)} className="text-[10px] text-brand hover:underline font-medium">
                Edit
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function NotesDrawer({ notes = [], currentUser, ticketId, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);
  const count = notes.length;

  const addNote = async () => {
    if (!draft.trim()) return;
    setAdding(true);
    try {
      await ticketService.addNote(ticketId, draft);
      setDraft('');
      onUpdated();
    } catch (err) { console.error(err); }
    finally { setAdding(false); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Tooltip label="Internal notes" placement="bottom">
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-[7px] h-[32px] rounded-[8px] border border-line bg-canvas
                     px-[11px] text-[12px] font-semibold text-subtle
                     hover:border-brand hover:text-brand transition-colors"
        >
          <i className="ti ti-lock text-[13px]" />
          Notes
          {count > 0 && (
            <span className="min-w-[18px] h-[18px] px-[5px] rounded-full bg-brand text-white
                             text-[10px] font-bold leading-[18px] text-center">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>
      </Tooltip>

      <SheetContent hideClose className="w-[400px] max-w-[92vw] p-0 flex flex-col overflow-hidden">
        <div className="bg-brand px-5 py-[14px] flex items-center justify-between shrink-0">
          <SheetTitle className="text-[14px] font-bold text-white tracking-[-0.1px] flex items-center gap-[7px]">
            <i className="ti ti-lock text-[14px]" />
            Internal Notes
          </SheetTitle>
          <SheetClose
            aria-label="Close"
            className="w-7 h-7 rounded-[6px] bg-[rgba(255,255,255,0.2)] text-white flex items-center justify-center
                       hover:bg-[rgba(255,255,255,0.35)] transition-colors"
          >
            <i className="ti ti-x text-[14px]" />
          </SheetClose>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-app p-[14px] flex flex-col gap-[8px]">
          {count === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 gap-[6px]">
              <i className="ti ti-notes text-[26px] text-faint/60" />
              <p className="text-[12px] text-faint">No internal notes yet.</p>
            </div>
          ) : (
            notes.map((note) => (
              <NoteItem
                key={note.note_id}
                note={note}
                currentUser={currentUser}
                ticketId={ticketId}
                onUpdated={onUpdated}
              />
            ))
          )}
        </div>

        <div className="border-t border-line bg-canvas p-[14px] shrink-0">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add an internal note (visible to your team only)..."
              rows={3}
              className="w-full text-[12px] text-ink bg-surface border border-line rounded-[7px] px-[10px] py-[8px]
                         outline-none resize-vertical min-h-[70px] placeholder:text-faint
                         focus:border-brand transition-colors"
            />
            <div className="flex items-center justify-between gap-[16px] mt-[8px]">
              <span className="text-[10px] text-faint">Internal note for your team only. It is not sent to the reporter.</span>
              <button
                onClick={addNote}
                disabled={adding || !draft.trim()}
                className="inline-flex items-center gap-[6px] shrink-0 bg-brand hover:bg-brand-hover text-white rounded-[7px]
                           px-[14px] py-[7px] text-[12px] font-semibold transition-colors disabled:opacity-50"
              >
                <i className="ti ti-notes text-[13px]" />
                {adding ? 'Adding...' : 'Add Note'}
              </button>
            </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
