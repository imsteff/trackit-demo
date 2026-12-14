import { useEffect, useMemo, useState } from 'react';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose,
} from '@/components/ui/sheet';
import ticketService from '../../../services/ticketService';
import notify from '../../../lib/notify';
import { DatePicker, TimePicker } from '@/components/common/DateTimeField';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';

const inputCls =
  'w-full bg-canvas border border-line rounded-[7px] px-[10px] py-[7px] text-[12.5px] text-ink ' +
  'outline-none focus:border-brand focus:bg-surface transition-colors placeholder:text-faint';

const labelCls = 'block text-[11px] font-semibold text-subtle mb-[5px]';

const pad = (n) => String(n).padStart(2, '0');
const nowParts = () => {
  const d = new Date();
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
};

function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex rounded-[8px] border border-line bg-canvas p-[3px] gap-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            'px-[14px] py-[5px] rounded-[6px] text-[12px] font-semibold transition-colors ' +
            (value === o.value ? 'bg-brand text-white shadow-sm' : 'text-subtle hover:text-ink')
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function ResolveSheet({ open, onOpenChange, ticket, user, onResolved }) {
  const isIT = ticket?.dept_status === 0;

  const [resolutionType, setResolutionType] = useState(0);
  const [replacement, setReplacement] = useState(0);
  const [rows, setRows] = useState([{ devId: '', qty: 1 }]);
  const [completedBy, setCompletedBy] = useState('');
  const init = useMemo(nowParts, [open]);
  const [date, setDate] = useState(init.date);
  const [time, setTime] = useState(init.time);
  const [rootCause, setRootCause] = useState('');
  const [resolution, setResolution] = useState('');

  const [devices, setDevices] = useState([]);
  const [techs, setTechs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const parts = nowParts();
    setResolutionType(0);
    setReplacement(0);
    setRows([{ devId: '', qty: 1 }]);
    setCompletedBy(ticket?.assigned_to || '');
    setDate(parts.date);
    setTime(parts.time);
    setRootCause('');
    setResolution('');
    setError('');
  }, [open, ticket?.assigned_to]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    ticketService.getUsers(user?.dept_slug).then((list) => alive && setTechs(list)).catch(() => {});
    if (isIT && devices.length === 0) {
      ticketService.getDevices().then((list) => alive && setDevices(list)).catch(() => {});
    }
    return () => { alive = false; };
  }, [open, isIT, user?.dept_slug]);

  const addRow = () => setRows((r) => [...r, { devId: '', qty: 1 }]);
  const removeRow = (i) => setRows((r) => (r.length === 1 ? r : r.filter((_, idx) => idx !== i)));
  const setRow = (i, patch) => setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const submit = async () => {
    setError('');
    if (!rootCause.trim()) return setError('Root cause is required.');
    if (!resolution.trim()) return setError('Resolution is required.');
    const wantsDevices = isIT && replacement === 1;
    const cleanRows = rows.filter((r) => r.devId);
    if (wantsDevices && cleanRows.length === 0) return setError('Add at least one replaced device.');

    setSaving(true);
    try {
      await notify.promise(
        ticketService.resolveTicket(ticket.ticket_no, {
          rootCause: rootCause.trim(),
          resolution: resolution.trim(),
          resolutionType,
          replacement,
          devices: wantsDevices ? cleanRows.map((r) => ({ devId: r.devId, qty: r.qty })) : [],
          completedBy,
          resolvedAt: `${date} ${time}:00`,
        }),
        {
          loading: `Resolving ${ticket.ticket_no}…`,
          success: { title: 'Ticket resolved.', description: `${ticket.ticket_no} is now marked as Resolved.` },
          error: (err) => err?.response?.data?.message || 'Failed to resolve ticket.',
        },
      );
      onResolved?.();
      onOpenChange(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to resolve ticket.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[440px] flex flex-col p-0 gap-0">
        <SheetHeader className="px-[20px] pt-[20px] pb-[14px] border-b border-line">
          <SheetTitle className="flex items-center gap-[8px]">
            <span className="w-[26px] h-[26px] rounded-[7px] bg-[#16a34a]/12 text-[#16a34a] flex items-center justify-center">
              <i className="ti ti-circle-check text-[15px]" />
            </span>
            Resolve {ticket?.ticket_no}
          </SheetTitle>
          <SheetDescription>Record the resolution details before closing this ticket.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto scrollbar-app px-[20px] py-[16px] space-y-[16px]">
          {isIT && (
            <div>
              <span className={labelCls}>Resolution type</span>
              <Segmented
                value={resolutionType}
                onChange={setResolutionType}
                options={[{ value: 0, label: 'SDA' }, { value: 1, label: 'On-site' }]}
              />
            </div>
          )}

          {isIT && (
            <div>
              <span className={labelCls}>Device replacement?</span>
              <Segmented
                value={replacement}
                onChange={setReplacement}
                options={[{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }]}
              />
            </div>
          )}

          {isIT && replacement === 1 && (
            <div className="rounded-[9px] border border-line bg-canvas/60 p-[12px]">
              <div className="flex items-center justify-between mb-[8px]">
                <span className="text-[11px] font-semibold text-subtle">Replaced devices</span>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-[4px] text-[11px] font-semibold text-brand hover:text-brand-hover"
                >
                  <i className="ti ti-plus text-[12px]" /> Add
                </button>
              </div>
              <div className="space-y-[8px]">
                {rows.map((row, i) => (
                  <div key={i} className="flex items-center gap-[7px]">
                    <Select value={row.devId || undefined} onValueChange={(v) => setRow(i, { devId: v })}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select device…" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[240px]">
                        {devices.map((d) => (
                          <SelectItem key={d.id} value={String(d.id)}>
                            {d.name}{d.active ? '' : ' (inactive)'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <input
                      type="number"
                      min="1"
                      value={row.qty}
                      onChange={(e) => setRow(i, { qty: e.target.value })}
                      className={inputCls + ' w-[64px] text-center'}
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(i)}
                      disabled={rows.length === 1}
                      aria-label="Remove device"
                      className="w-[28px] h-[28px] shrink-0 rounded-[6px] flex items-center justify-center text-faint hover:text-danger hover:bg-danger/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                    >
                      <i className="ti ti-trash text-[13px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className={labelCls}>Completed by</span>
            <Select
              value={completedBy || '__assigned'}
              onValueChange={(v) => setCompletedBy(v === '__assigned' ? '' : v)}
            >
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-[240px]">
                <SelectItem value="__assigned">{ticket?.assigned_to || 'Unassigned'}</SelectItem>
                {techs.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-[10px]">
            <div>
              <span className={labelCls}>Resolved date</span>
              <DatePicker value={date} max={nowParts().date} onChange={setDate} />
            </div>
            <div>
              <span className={labelCls}>Resolved time</span>
              <TimePicker value={time} onChange={setTime} />
            </div>
          </div>

          <div>
            <label className={labelCls} htmlFor="rs-root">Root cause <span className="text-danger">*</span></label>
            <textarea id="rs-root" rows={3} value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              placeholder="What caused the issue?"
              className={inputCls + ' resize-none leading-[1.5]'} />
          </div>

          <div>
            <label className={labelCls} htmlFor="rs-res">Resolution <span className="text-danger">*</span></label>
            <textarea id="rs-res" rows={4} value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              placeholder="How was it fixed?"
              className={inputCls + ' resize-none leading-[1.5]'} />
          </div>

          {error && (
            <div className="flex items-start gap-[7px] text-[12px] text-danger bg-danger/8 border border-danger/25 rounded-[7px] px-[10px] py-[8px]">
              <i className="ti ti-alert-circle text-[14px] mt-[1px]" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <SheetFooter className="px-[20px] py-[14px] border-t border-line">
          <SheetClose asChild>
            <button
              type="button"
              className="px-[16px] py-[8px] rounded-[8px] text-[12.5px] font-semibold text-subtle border border-line hover:bg-canvas hover:text-ink transition-colors"
            >
              Cancel
            </button>
          </SheetClose>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="px-[18px] py-[8px] rounded-[8px] text-[12.5px] font-bold text-white bg-brand hover:bg-brand-hover shadow-sm transition-colors disabled:opacity-60 inline-flex items-center gap-[6px]"
          >
            {saving ? <i className="ti ti-loader-2 animate-spin text-[14px]" /> : <i className="ti ti-circle-check text-[14px]" />}
            {saving ? 'Resolving…' : 'Resolve ticket'}
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
