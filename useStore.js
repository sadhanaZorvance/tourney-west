import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isOnline } from './supabase';

const KEY = 'westend_tourn_v1';
const TID = 'westend_main';

export const DEFAULT = {
  teams: [],       // [{id, name, p1, p2, group, withdrawn}]
  matches: [],     // [{id, t1, t2, round, slot, court, pool, status, setT1, setT2, winner}]
  pools: null,     // {platinum:[id,...], diamond:[...], gold:[...]} — set after R1
  config: {
    courts: 3,
    pointsToWin: 21,
    pointsCap: 25,
    deuce: true,
    phase: 'setup', // setup | round1 | transition | round2 | done
  },
  adminHash: null, // bcrypt-style not needed; we store a simple hashed pw
};

function lLoad() {
  try { const r = localStorage.getItem(KEY); if (r) return { ...DEFAULT, ...JSON.parse(r) }; } catch(e) {}
  return DEFAULT;
}
function lSave(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch(e) {} }

async function rLoad() {
  if (!supabase) return null;
  const { data } = await supabase.from('tournament_state').select('state').eq('id', TID).single();
  return data ? { ...DEFAULT, ...data.state } : null;
}
async function rSave(s) {
  if (!supabase) return;
  await supabase.from('tournament_state').upsert({ id: TID, state: s, updated_at: new Date().toISOString() });
}

export function useStore() {
  const [state, setState] = useState(lLoad);
  const [synced, setSynced] = useState(!isOnline);
  const timer = useRef(null);
  const mounted = useRef(true);

  useEffect(() => {
    if (!isOnline) return;
    rLoad().then(r => {
      if (!mounted.current) return;
      if (r) { setState(r); lSave(r); }
      setSynced(true);
    });
  }, []);

  useEffect(() => {
    if (!isOnline) return;
    const ch = supabase.channel('wend_state')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournament_state', filter: `id=eq.${TID}` },
        p => { if (!mounted.current) return; const d = p.new?.state; if (d) { setState({ ...DEFAULT, ...d }); lSave(d); } })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  useEffect(() => () => { mounted.current = false; }, []);

  const update = useCallback((fn) => {
    setState(prev => {
      const next = typeof fn === 'function' ? fn(prev) : { ...prev, ...fn };
      lSave(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => rSave(next), 400);
      return next;
    });
  }, []);

  return [state, update, synced];
}
