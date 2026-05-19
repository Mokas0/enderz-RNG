import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useInventory(playerId) {
  const [items, setItems] = useState([]);
  const [auraCount, setAuraCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!playerId) return;
    const [{ data: inv }, { count }] = await Promise.all([
      supabase
        .from('inventory')
        .select('id, obtained_at, roll_number, count, auras(*)')
        .eq('player_id', playerId)
        .order('obtained_at', { ascending: false }),
      supabase.from('auras').select('id', { count: 'exact', head: true }),
    ]);
    setItems(inv || []);
    setAuraCount(count || 0);
    setLoading(false);
  }, [playerId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, auraCount, loading, refresh };
}
