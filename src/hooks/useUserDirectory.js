import { useEffect, useState } from 'react';
import ticketService from '../services/ticketService';

const cache = new Map();
const inflight = new Map();

const norm = (v) => String(v || '').toLowerCase().replace(/\s+/g, ' ').trim();
const bookend = (n) => {
  const p = n.split(' ').filter(Boolean);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1]}` : n;
};

async function load(dept) {
  if (cache.has(dept)) return cache.get(dept);
  if (!inflight.has(dept)) {
    inflight.set(
      dept,
      ticketService
        .getUsers(dept)
        .then((list) => {
          const arr = Array.isArray(list) ? list : [];
          cache.set(dept, arr);
          return arr;
        })
        .catch(() => {
          cache.set(dept, []);
          return [];
        })
        .finally(() => inflight.delete(dept)),
    );
  }
  return inflight.get(dept);
}

export function useUserDirectory(dept) {
  const [users, setUsers] = useState(() => cache.get(dept) || []);

  useEffect(() => {
    let alive = true;
    if (!dept) return undefined;
    load(dept).then((list) => { if (alive) setUsers(list); });
    return () => { alive = false; };
  }, [dept]);

  const avatarFor = (name) => {
    const n = norm(name);
    if (!n || !users.length) return undefined;
    const hit =
      users.find((u) => norm(u.value) === n || norm(u.label) === n) ||
      users.find((u) => bookend(norm(u.value)) === bookend(n));
    return hit?.img || undefined;
  };

  return { users, avatarFor };
}

export default useUserDirectory;
