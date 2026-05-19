import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

// Live feed: only Legendary+ (rarity_tier >= 5).
export function useLiveFeed() {
  const [events, setEvents] = useState([]);
  const [cosmicFlash, setCosmicFlash] = useState(false);
  const idRef = useRef(0);

  useEffect(() => {
    let active = true;

    supabase
      .from('roll_log')
      .select('*')
      .gte('rarity_tier', 5)
      .order('rolled_at', { ascending: false })
      .limit(12)
      .then(({ data }) => {
        if (active && data) {
          setEvents(data.map((e) => ({ ...e, _k: idRef.current++ })));
        }
      });

    const channel = supabase
      .channel('rare-rolls')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'roll_log',
          filter: 'rarity_tier=gte.5',
        },
        (payload) => {
          const ev = { ...payload.new, _k: idRef.current++ };
          setEvents((prev) => [ev, ...prev].slice(0, 24));
          if (ev.rarity_tier >= 8) {
            setCosmicFlash(true);
            setTimeout(() => setCosmicFlash(false), 1200);
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { events, cosmicFlash };
}
