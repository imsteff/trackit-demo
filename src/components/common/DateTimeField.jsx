import { useState } from 'react';
import { format, parse } from 'date-fns';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import Calendar from '@/components/ui/calendar';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';

const pad = (n) => String(n).padStart(2, '0');

const HOURS = Array.from({ length: 12 }, (_, i) => pad(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));

const to12 = (hhmm) => {
  const [h, m] = (hhmm || '00:00').split(':').map(Number);
  const mer = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { hour: pad(h12), minute: pad(m || 0), mer };
};

const to24 = ({ hour, minute, mer }) => {
  let h = Number(hour) % 12;
  if (mer === 'PM') h += 12;
  return `${pad(h)}:${minute}`;
};

const triggerCls =
  'w-[70px] justify-between rounded-[7px] border-line bg-canvas px-[8px] py-[7px] text-[12.5px]';

export function DatePicker({ value, onChange, max, className }) {
  const [open, setOpen] = useState(false);
  const selected = value ? parse(value, 'yyyy-MM-dd', new Date()) : undefined;
  const maxDate = max ? parse(max, 'yyyy-MM-dd', new Date()) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={
            'w-full flex items-center justify-between rounded-[7px] border border-line bg-canvas ' +
            'px-[10px] py-[7px] text-[12.5px] text-ink outline-none transition-colors ' +
            'hover:border-brand focus:border-brand ' + (className || '')
          }
        >
          <span className={selected ? '' : 'text-faint'}>
            {selected ? format(selected, 'MMM d, yyyy') : 'Select date'}
          </span>
          <i className="ti ti-calendar text-[15px] text-faint" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-[8px]" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          disabled={maxDate ? { after: maxDate } : undefined}
          onSelect={(d) => {
            if (d) onChange(format(d, 'yyyy-MM-dd'));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function TimePicker({ value, onChange }) {
  const { hour, minute, mer } = to12(value);
  const set = (patch) => onChange(to24({ hour, minute, mer, ...patch }));

  return (
    <div className="flex items-center gap-[5px]">
      <Select value={hour} onValueChange={(v) => set({ hour: v })}>
        <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
        <SelectContent className="max-h-[220px]">
          {HOURS.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
        </SelectContent>
      </Select>
      <span className="text-subtle font-semibold">:</span>
      <Select value={minute} onValueChange={(v) => set({ minute: v })}>
        <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
        <SelectContent className="max-h-[220px]">
          {MINUTES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={mer} onValueChange={(v) => set({ mer: v })}>
        <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="AM">AM</SelectItem>
          <SelectItem value="PM">PM</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
