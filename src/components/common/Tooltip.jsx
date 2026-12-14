import { useState, useRef, useCallback, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';

const GAP = 6;
const EDGE = 6;

export default function Tooltip({ label, children, placement = 'top', className = '' }) {
  const ref = useRef(null);
  const tipRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);

  const place = useCallback(() => {
    const el = ref.current;
    const tip = tipRef.current;
    if (!el || !tip) return;
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    let top;
    let left;
    switch (placement) {
      case 'bottom': top = r.bottom + GAP; left = r.left + r.width / 2 - tw / 2; break;
      case 'left':   top = r.top + r.height / 2 - th / 2; left = r.left - GAP - tw; break;
      case 'right':  top = r.top + r.height / 2 - th / 2; left = r.right + GAP; break;
      default:       top = r.top - GAP - th; left = r.left + r.width / 2 - tw / 2;
    }
    left = Math.max(EDGE, Math.min(left, window.innerWidth - tw - EDGE));
    top = Math.max(EDGE, Math.min(top, window.innerHeight - th - EDGE));
    setPos({ top, left });
  }, [placement]);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return undefined;
    const onScroll = () => place();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, place]);

  if (label == null || label === '') return children;

  const show = () => setOpen(true);
  const hide = () => { setOpen(false); setPos(null); };

  return (
    <span
      ref={ref}
      className={`inline-flex ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
    >
      {children}
      {open && createPortal(
        <span
          ref={tipRef}
          role="tooltip"
          style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, zIndex: 9999 }}
          className={`pointer-events-none w-max max-w-[260px] rounded-[6px] border border-white/10
                     bg-[#1e293b] dark:bg-[#2a313d] px-[8px] py-[4px] text-[11px] font-medium leading-[1.4]
                     text-white text-center shadow-lg transition-opacity duration-100 ${pos ? 'opacity-100' : 'opacity-0'}`}
        >
          {label}
        </span>,
        document.body
      )}
    </span>
  );
}
