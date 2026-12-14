import { useState, useEffect } from 'react';
import reportService from '../services/reportService';

export const useReportSummary = (params = {}) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reportService.getSummary(params)
      .then((data) => { if (active) setSummary(data); })
      .catch(console.error)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [JSON.stringify(params)]);

  return { summary, loading };
};
