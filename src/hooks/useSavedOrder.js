import { useCallback } from 'react';
import { usePersistentState } from './usePersistentState';

const keyOfDefault = (item) => item.key;

// Sort `items` by a saved list of keys. Keys missing from the saved order
// (newly created items) keep their natural order and go to the end.
export function applyOrder(items, order, keyOf = keyOfDefault) {
  if (!Array.isArray(order) || !order.length) return items;
  const idx = new Map(order.map((k, i) => [k, i]));
  return [...items].sort((a, b) => {
    const ai = idx.has(keyOf(a)) ? idx.get(keyOf(a)) : Infinity;
    const bi = idx.has(keyOf(b)) ? idx.get(keyOf(b)) : Infinity;
    return ai === bi ? 0 : ai - bi;
  });
}

// User-defined ordering for one or more lists, persisted in localStorage
// under `storageKey` as { [section]: [key, key, ...] }.
//
//   const { sortBy, reorder } = useSavedOrder('trackit.viewOrder');
//   const rows = sortBy('groups', groups);
//   <Sortable items={rows.map((g) => g.key)} onReorder={reorder('groups')}>
export function useSavedOrder(storageKey) {
  const [order, setOrder] = usePersistentState(storageKey, {});

  const sortBy = useCallback(
    (section, items, keyOf) => applyOrder(items, order?.[section], keyOf),
    [order],
  );

  const reorder = useCallback(
    (section) => (keys) => setOrder((prev) => ({ ...(prev || {}), [section]: keys })),
    [setOrder],
  );

  return { order, sortBy, reorder };
}

export default useSavedOrder;
