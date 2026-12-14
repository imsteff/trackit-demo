import { useEffect, useState } from 'react';
import emailService from '../services/emailService';

export function useAppConfig() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    let alive = true;
    emailService.getConfig()
      .then((c) => { if (alive) setConfig(c); })
      .catch((err) => console.error('[useAppConfig]', err));
    return () => { alive = false; };
  }, []);

  return config;
}

export default useAppConfig;
