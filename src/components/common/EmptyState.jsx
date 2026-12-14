import { useEffect, useRef } from 'react';
import lottie from 'lottie-web/build/player/lottie_light';
import emptyAnim from '../../assets/empty-state.json';

const CROP_TOP = 0.16;
const CROP_KEEP = 0.48;

export default function EmptyState({ title, subtitle, size = 460, className = '' }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: boxRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: emptyAnim,
    });
    anim.setSpeed(1.4);
    return () => anim.destroy();
  }, []);

  return (
    <div className={`flex-1 flex flex-col items-center justify-center text-center px-8 select-none ${className}`}>
      <div style={{ width: size, height: size * CROP_KEEP, overflow: 'hidden' }} className="pointer-events-none">
        <div ref={boxRef} aria-hidden style={{ width: size, height: size, marginTop: -size * CROP_TOP }} />
      </div>
      {title && <p className="mt-2 text-[14px] font-semibold text-brand">{title}</p>}
      {subtitle && (
        <p className="mt-1 text-[12px] text-faint max-w-[300px] leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
