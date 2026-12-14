import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import BrandIntro from './BrandIntro';

const SEEN_KEY = 'trackit.splashSeen';

export default function SplashGate({ children }) {
  const { user } = useAuth();
  const [done, setDone] = useState(() => {
    try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
  });

  const finish = () => {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch {  }
    setDone(true);
  };

  if (!user || done) return children;

  return (
    <>
      {children}
      <BrandIntro user={user} onDone={finish} />
    </>
  );
}
