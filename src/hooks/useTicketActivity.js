import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import ticketService from '../services/ticketService';

const EMPTY = [];

// reloadKey: change it to refetch silently (rows stay visible, no skeleton)
export function useTicketActivity(ticketId, reloadKey) {
  const [state, setState] = useState({ history: EMPTY, turnover: EMPTY, loading: false, error: null });
  const controllerRef = useRef(null);
  const loadedForRef = useRef(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!ticketId) {
      setState({ history: EMPTY, turnover: EMPTY, loading: false, error: null });
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));

    try {
      const data = await ticketService.getActivity(ticketId, { signal: controller.signal });
      if (controller.signal.aborted) return;
      loadedForRef.current = ticketId;
      setState({
        history: Array.isArray(data?.history) ? data.history : EMPTY,
        turnover: Array.isArray(data?.turnover) ? data.turnover : EMPTY,
        loading: false,
        error: null,
      });
    } catch (err) {

      if (axios.isCancel?.(err) || err?.name === 'CanceledError' || controller.signal.aborted) return;
      console.error('[useTicketActivity]', err);
      setState({ history: EMPTY, turnover: EMPTY, loading: false, error: err });
    }
  }, [ticketId]);

  useEffect(() => {
    load({ silent: loadedForRef.current === ticketId });
    return () => controllerRef.current?.abort();
  }, [load, reloadKey]);

  return { ...state, reload: load };
}

export default useTicketActivity;
