import { useLayoutEffect, useRef, useState } from 'react';

const TABS = [
  { key: 'details', label: 'Details' },
];

const BASE = 100;

export default function TicketTabs({ activeTab, onChange }) {
  if (TABS.length < 2) return null;
  return <Tabs activeTab={activeTab} onChange={onChange} />;
}

function Tabs({ activeTab, onChange }) {
  const wrapRef = useRef(null);
  const refs = useRef({});
  const [ind, setInd] = useState({ x: 0, s: 0, ready: false });

  useLayoutEffect(() => {
    const el = refs.current[activeTab];
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const x = el.offsetLeft;
    const w = el.offsetWidth;
    setInd({ x, s: w / BASE, ready: true });
  }, [activeTab]);

  useLayoutEffect(() => {
    const onResize = () => {
      const el = refs.current[activeTab];
      if (el) setInd({ x: el.offsetLeft, s: el.offsetWidth / BASE, ready: true });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTab]);

  const onKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.key === activeTab);
    if (e.key === 'ArrowRight') { e.preventDefault(); onChange(TABS[(i + 1) % TABS.length].key); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); onChange(TABS[(i - 1 + TABS.length) % TABS.length].key); }
  };

  return (
    <div className="bg-surface border-b border-line px-6 shrink-0">
      <div
        ref={wrapRef}
        role="tablist"
        onKeyDown={onKeyDown}
        className="relative flex gap-0"
      >
        {TABS.map((t) => {
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              ref={(el) => { refs.current[t.key] = el; }}
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.key)}
              className={
                'relative px-[18px] py-[11px] text-[12px] font-semibold whitespace-nowrap outline-none ' +
                'transition-colors duration-200 ease-out rounded-t-[6px] ' +
                'focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset ' +
                (active
                  ? 'text-brand'
                  : 'text-faint hover:text-ink hover:bg-line-soft/60')
              }
            >
              {t.label}
            </button>
          );
        })}

        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-[2px] rounded-full bg-brand
                     transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]
                     motion-reduce:transition-none"
          style={{
            width: `${BASE}px`,
            transform: `translateX(${ind.x}px) scaleX(${ind.s})`,
            transformOrigin: 'left',
            opacity: ind.ready ? 1 : 0,
          }}
        />
      </div>
    </div>
  );
}
