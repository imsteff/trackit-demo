import { useCallback, useEffect, useState } from 'react';
import savedViewService from '../services/savedViewService';

export function useSavedViews() {
  const [views, setViews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setViews(await savedViewService.list());
    } catch {
      setViews((prev) => prev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { views, loading, reload: load, setViews };
}
