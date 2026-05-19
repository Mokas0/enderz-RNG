import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export const ITEM_META = {
  small_potion: { label: 'Lucky Potion', mult: 2, durationMs: 10 * 60_000 },
  mega_potion: { label: 'Mega Potion', mult: 5, durationMs: 5 * 60_000 },
  divine_amulet: { label: 'Fortune Amulet', mult: 10, durationMs: 2 * 60_000 },
};

export function useLuck(playerId) {
  const [items, setItems] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [reward, setReward] = useState(0);
  const claimedRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!playerId) return;
    const { data } = await supabase
      .from('luck_items')
      .select('*')
      .eq('player_id', playerId)
      .eq('used', false)
      .order('created_at', { ascending: true });
    setItems(data || []);
  }, [playerId]);

  // passive accrual + initial load
  useEffect(() => {
    if (!playerId || claimedRef.current) return;
    claimedRef.current = true;
    (async () => {
      try {
        const { data } = await supabase.functions.invoke('claim-potions', {
          body: {},
        });
        if (data?.earned > 0) setReward(data.earned);
      } catch {
        /* non-fatal */
      }
      refresh();
    })();
  }, [playerId, refresh]);

  // 1s tick to drive countdowns
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const active = items.filter(
    (i) => i.expires_at && new Date(i.expires_at).getTime() > now
  );
  const available = items.filter((i) => !i.expires_at);
  const multiplier = active.length
    ? Math.max(...active.map((i) => i.multiplier))
    : 1;
  const activeUntil = active.length
    ? Math.max(...active.map((i) => new Date(i.expires_at).getTime()))
    : null;
  const secondsLeft = activeUntil
    ? Math.max(0, Math.round((activeUntil - now) / 1000))
    : 0;

  const activate = useCallback(
    async (item) => {
      const meta = ITEM_META[item.item_type];
      if (!meta) return;
      const expires = new Date(Date.now() + meta.durationMs).toISOString();
      await supabase
        .from('luck_items')
        .update({ expires_at: expires })
        .eq('id', item.id);
      refresh();
    },
    [refresh]
  );

  const clearReward = useCallback(() => setReward(0), []);

  return {
    items,
    available,
    active,
    multiplier,
    secondsLeft,
    activate,
    refresh,
    reward,
    clearReward,
  };
}
