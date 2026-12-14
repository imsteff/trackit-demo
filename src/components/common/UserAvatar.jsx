import { useState } from 'react';
import Tooltip from './Tooltip';

const TONES = [
  'bg-[#f59e0b]', 'bg-[#2563eb]', 'bg-[#16a34a]',
  'bg-[#7c3aed]', 'bg-[#dc2626]', 'bg-[#0891b2]',
  'bg-[#db2777]', 'bg-[#65a30d]',
];

const toneFor = (seed = '') => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

export const initialsOf = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function UserAvatar({ name, src, size = 26, className = '', title }) {
  const [failed, setFailed] = useState(false);
  const initials = initialsOf(name);
  const showImg = src && !failed;

  return (
    <Tooltip label={title || name || 'Unknown'} className={`shrink-0 ${className}`}>
      <span
        style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.38)) }}
        className={
          'inline-flex items-center justify-center rounded-full shrink-0 overflow-hidden ' +
          'font-bold text-white select-none ring-1 ring-inset ring-black/10 ' +
          (showImg ? 'bg-line' : toneFor(name || '?'))
        }
      >
        {showImg ? (
          <img
            src={src}
            alt={name || ''}
            loading="lazy"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          initials || <i className="ti ti-user opacity-80" />
        )}
      </span>
    </Tooltip>
  );
}
