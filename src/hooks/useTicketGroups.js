import { useCallback, useEffect, useState } from 'react';
import ticketGroupService from '../services/ticketGroupService';

export function useTicketGroups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setGroups(await ticketGroupService.list());
    } catch {
      setGroups((prev) => prev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { groups, loading, reload: load, setGroups };
}
