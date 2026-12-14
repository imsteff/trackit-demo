import { useRef, useState } from 'react';
import Tooltip from '../../../components/common/Tooltip';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialsOf = (email) => {
  const local = (email.split('@')[0] || '').replace(/[._-]+/g, ' ').trim();
  const parts = local.split(' ').filter(Boolean);
  if (!parts.length) return '?';
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
};

const AVATAR_TONES = [
  'bg-[#f59e0b]', 'bg-[#2563eb]', 'bg-[#16a34a]',
  'bg-[#7c3aed]', 'bg-[#dc2626]', 'bg-[#0891b2]',
];
const toneFor = (email) => {
  let h = 0;
  for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
};

function Chip({ email, onRemove, locked = false, lockReason = '' }) {
  const bad = !locked && !EMAIL_RE.test(email);
  return (
    <Tooltip
      label={bad ? `${email} — not a valid email` : (locked ? `${email} — ${lockReason}` : email)}
      className="max-w-full min-w-0"
    >
    <span
      className={
        'inline-flex items-center gap-[6px] pl-[3px] pr-[5px] py-[2px] rounded-full max-w-full ' +
        'text-[12px] transition-colors duration-150 ' +
        (bad
          ? 'bg-[#fef2f2] text-[#b91c1c] ring-1 ring-inset ring-[#fecaca]'
          : 'bg-canvas text-ink hover:bg-line-soft')
      }
    >
      <span
        className={`w-[18px] h-[18px] rounded-full shrink-0 flex items-center justify-center
                    text-[8.5px] font-bold text-white ${bad ? 'bg-[#dc2626]' : toneFor(email)}`}
      >
        {initialsOf(email)}
      </span>
      <span className="truncate max-w-[190px]">{email}</span>
      {locked ? (
        <i className="ti ti-lock text-[10px] text-faint shrink-0" aria-hidden />
      ) : (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${email}`}
          className="shrink-0 w-[15px] h-[15px] rounded-full flex items-center justify-center
                     text-faint hover:text-ink hover:bg-line transition-colors duration-150"
        >
          <i className="ti ti-x text-[11px]" />
        </button>
      )}
    </span>
    </Tooltip>
  );
}

export default function RecipientField({
  label,
  value = [],
  onChange,
  placeholder = 'name@example.com',
  trailing = null,
  autoFocus = false,

  locked = [],
  lockReason = 'always included',
}) {
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const commit = (raw) => {
    const found = String(raw)
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!found.length) return;
    const next = [...value];
    found.forEach((e) => { if (!next.includes(e)) next.push(e); });
    onChange(next);
    setDraft('');
  };

  const onKeyDown = (e) => {
    if ([',', ';', 'Enter', 'Tab', ' '].includes(e.key)) {
      if (draft.trim()) { e.preventDefault(); commit(draft); }
      return;
    }
    if (e.key === 'Backspace' && !draft && value.length) {
      e.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const onPaste = (e) => {
    const text = e.clipboardData.getData('text');
    if (/[,;\s]/.test(text)) { e.preventDefault(); commit(text); }
  };

  return (
    <div className="flex items-start gap-2">
      <span className="text-[11px] font-semibold text-subtle w-[26px] shrink-0 pt-[7px]">{label}</span>
      <div
        onClick={() => inputRef.current?.focus()}
        className={
          'flex-1 min-w-0 flex flex-wrap items-center gap-[5px] rounded-[6px] px-[8px] py-[5px] ' +
          'border cursor-text transition-[border-color,background-color,box-shadow] duration-150 ' +
          (focused
            ? 'border-brand bg-surface shadow-[0_0_0_3px_rgba(250,154,33,0.15)]'
            : 'border-line bg-canvas hover:border-[#cbd5e1]')
        }
      >
        {locked.map((email) => (
          <Chip key={`locked-${email}`} email={email} locked lockReason={lockReason} />
        ))}
        {value.map((email, i) => (
          <Chip
            key={`${email}-${i}`}
            email={email}
            onRemove={() => onChange(value.filter((_, n) => n !== i))}
          />
        ))}
        <input
          ref={inputRef}
          value={draft}
          autoFocus={autoFocus}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); if (draft.trim()) commit(draft); }}
          placeholder={value.length || locked.length ? '' : placeholder}
          className="flex-1 min-w-[110px] bg-transparent outline-none text-[12px] text-ink
                     placeholder:text-faint py-[2px]"
        />
      </div>
      {trailing}
    </div>
  );
}
