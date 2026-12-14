import { useState, useEffect, useCallback } from 'react';
import ticketService from '../services/ticketService';

export function useNotes(ticketId) {
  const [notes, setNotes] = useState([]);

  const reload = useCallback(async () => {
    if (!ticketId) return;
    try {
      const data = await ticketService.getNotes(ticketId);
      setNotes(data);
    } catch (err) {
      console.error(err);
    }
  }, [ticketId]);

  useEffect(() => { reload(); }, [reload]);

  return { notes, reload };
}
