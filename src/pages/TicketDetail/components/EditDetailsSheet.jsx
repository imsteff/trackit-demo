import { useRef, useState } from 'react';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose,
} from '@/components/ui/sheet';
import RichEditor from './RichEditor';
import Tooltip from '../../../components/common/Tooltip';
import ticketService from '../../../services/ticketService';
import notify from '../../../lib/notify';
import { parseItDetails } from '../../../utils/htmlUtils';
import { hasHelpdeskForm } from '../../../utils/ticketShape';

const inputCls =
  'w-full bg-canvas border border-line rounded-[7px] px-[10px] py-[7px] text-[12.5px] text-ink ' +
  'outline-none focus:border-brand focus:bg-surface transition-colors placeholder:text-faint';
const labelCls = 'block text-[11px] font-semibold text-subtle mb-[5px]';

function Field({ label, children }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
    </div>
  );
}

function EditorToolbar({ editorRef }) {
  const btn = (icon, label, action) => (
    <Tooltip key={icon} label={label}>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editorRef.current?.exec(action); }}
        className="w-[26px] h-[26px] rounded-[5px] flex items-center justify-center text-subtle hover:bg-canvas hover:text-ink transition-colors"
      >
        <i className={`ti ${icon} text-[14px]`} />
      </button>
    </Tooltip>
  );
  return (
    <div className="flex items-center gap-[2px] px-[6px] py-[4px] border-b border-line bg-surface/60">
      {btn('ti-bold', 'Bold', 'bold')}
      {btn('ti-italic', 'Italic', 'italic')}
      {btn('ti-underline', 'Underline', 'underline')}
      <span className="w-px h-[14px] bg-line mx-[3px]" />
      {btn('ti-list', 'Bulleted list', 'insertUnorderedList')}
      {btn('ti-list-numbers', 'Numbered list', 'insertOrderedList')}
    </div>
  );
}

function RichField({ label, value, onChange, placeholder }) {
  const ref = useRef(null);
  return (
    <Field label={label}>
      <div className="w-full bg-canvas border border-line rounded-[7px] overflow-hidden focus-within:border-brand transition-colors">
        <EditorToolbar editorRef={ref} />
        <div className="px-[10px] py-[8px]">
          <RichEditor ref={ref} initialHtml={value} onChange={onChange} placeholder={placeholder} />
        </div>
      </div>
    </Field>
  );
}

function EditForm({ ticket, onOpenChange, onSaved }) {
  const hd = ticket?.helpdesk || {};
  const isIT = ticket?.dept_status === 0 || !hasHelpdeskForm(ticket);

  const [subject, setSubject] = useState(isIT ? '' : (hd.subject || ''));
  const [description, setDescription] = useState(
    isIT
      ? (ticket?.edited_description || parseItDetails(ticket?.details)?.descriptionHtml || '')
      : (hd.description || ''),
  );
  const [expected, setExpected] = useState(isIT ? '' : (hd.expected_behavior || ''));
  const [steps, setSteps] = useState(isIT ? '' : (hd.steps_to_replicate || ''));
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const payload = isIT
      ? { description }
      : {
          subject: subject.trim(),
          description,
          expected_behavior: expected,
          steps_to_replicate: steps,
        };
    setSaving(true);
    try {
      await notify.promise(ticketService.updateTicket(ticket.ticket_no, payload), {
        loading: 'Saving ticket details…',
        success: 'Ticket details updated.',
        error: (err) => err?.response?.data?.message || 'Failed to update ticket details.',
      });
      onSaved?.();
      onOpenChange(false);
    } catch {
      setSaving(false);
    }
  };

  return (
    <>
      <SheetHeader className="px-[20px] pt-[20px] pb-[14px] border-b border-line">
        <SheetTitle className="flex items-center gap-[8px]">
          <span className="w-[26px] h-[26px] rounded-[7px] bg-brand/12 text-brand flex items-center justify-center">
            <i className="ti ti-pencil text-[15px]" />
          </span>
          Edit details {ticket?.ticket_no}
        </SheetTitle>
        <SheetDescription>
          Update the reported details. Changes are saved to the ticket record with an audit trail.
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto scrollbar-app px-[20px] py-[16px] space-y-[16px]">
        {!isIT && (
          <Field label="Subject">
            <input
              className={inputCls}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ticket subject…"
            />
          </Field>
        )}

        <RichField
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Describe the issue…"
        />

        {!isIT && (
          <>
            <RichField
              label="Expected behavior"
              value={expected}
              onChange={setExpected}
              placeholder="What should happen instead…"
            />

            <RichField
              label="Steps to replicate"
              value={steps}
              onChange={setSteps}
              placeholder="Steps to reproduce the issue…"
            />
          </>
        )}
      </div>

      <SheetFooter className="px-[20px] py-[14px] border-t border-line flex-row justify-end gap-[8px]">
        <SheetClose asChild>
          <button
            type="button"
            className="px-[14px] py-[8px] rounded-[7px] text-[12.5px] font-semibold text-subtle
                       border border-line hover:bg-canvas transition-colors"
          >
            Cancel
          </button>
        </SheetClose>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="inline-flex items-center gap-[6px] px-[16px] py-[8px] rounded-[7px] text-[12.5px] font-semibold
                     text-white bg-brand hover:bg-brand-hover transition-colors disabled:opacity-50"
        >
          {saving && <i className="ti ti-loader-2 animate-spin text-[14px]" />}
          Save changes
        </button>
      </SheetFooter>
    </>
  );
}

export default function EditDetailsSheet({ open, onOpenChange, ticket, onSaved }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[440px] flex flex-col p-0 gap-0">
        {open && ticket && (
          <EditForm ticket={ticket} onOpenChange={onOpenChange} onSaved={onSaved} />
        )}
      </SheetContent>
    </Sheet>
  );
}
