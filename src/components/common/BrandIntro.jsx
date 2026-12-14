import { useEffect, useState } from 'react';
import brandMark from '../../assets/trackit-mark.svg';

const DEPT_CODES = { 0: 'IT Support', 1: 'IT Projects', 2: 'Business Intelligence' };
const SHOW_MS = 1700;
const EXIT_MS = 450;

export default function BrandIntro({ user, onDone }) {
  const [leaving, setLeaving] = useState(false);
  const first = String(user?.name || '').split(' ')[0];
  const dept = DEPT_CODES[user?.dept_status];

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const a = setTimeout(() => setLeaving(true), reduce ? 300 : SHOW_MS);
    const b = setTimeout(() => onDone?.(), (reduce ? 300 : SHOW_MS) + EXIT_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={'fixed inset-0 z-[200] flex items-center justify-center bg-canvas transition-opacity duration-500 ' +
        (leaving ? 'opacity-0 pointer-events-none' : 'opacity-100')}
      onClick={() => setLeaving(true)}
    >
      <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-500">
        <img src={brandMark} alt="" aria-hidden className="w-[64px] h-[64px]" />
        <div className="text-center">
          <div className="text-[22px] font-bold text-ink tracking-[-0.3px]">
            {first ? `Welcome, ${first}!` : 'Welcome!'}
          </div>
          <div className="mt-1 text-[13px] text-subtle">
            TrackIT{dept ? ` · ${dept}` : ''}
          </div>
        </div>
        <div className="w-[160px] h-[3px] rounded-full bg-line overflow-hidden">
          <div className="h-full bg-brand animate-[trackit-fill_1.7s_ease-out_forwards]" style={{ width: 0 }} />
        </div>
      </div>
      <style>{'@keyframes trackit-fill{to{width:100%}}'}</style>
    </div>
  );
}
