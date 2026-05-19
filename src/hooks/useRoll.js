import { useCallback, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getPhaseMultiplier } from '../lib/rollMath';

const PHASE_DURATION = {
  anticipation: 400,
  spinning: 800,
  reveal: 600,
  settle: 600,
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function useRoll({ onRolled } = {}) {
  const [phase, setPhase] = useState('idle');
  const [result, setResult] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState(null);
  const busyRef = useRef(false);

  const roll = useCallback(async () => {
    if (busyRef.current) return null;
    busyRef.current = true;
    setError(null);

    try {
      setPhase('anticipation');
      const reqStart = Date.now();
      const invokePromise = supabase.functions.invoke('roll', {
        body: {},
      });

      await wait(PHASE_DURATION.anticipation);
      setPhase('spinning');

      const { data, error: fnErr } = await invokePromise;
      if (fnErr) throw fnErr;
      if (data?.error) throw new Error(data.error);

      // keep spinning at least its minimum, even if the network was fast
      const elapsed = Date.now() - reqStart;
      const spinTarget = PHASE_DURATION.anticipation + PHASE_DURATION.spinning;
      if (elapsed < spinTarget) await wait(spinTarget - elapsed);

      const aura = data.aura;
      const mult = getPhaseMultiplier(aura.rarity_tier);

      setResult(aura);
      setIsNew(!!data.isNew);
      setPhase('reveal');
      await wait(PHASE_DURATION.reveal * mult);

      setPhase('settle');
      await wait(PHASE_DURATION.settle * mult);

      setPhase('idle');
      onRolled?.({ aura, isNew: !!data.isNew, rollNumber: data.roll_number });
      return { aura, isNew: !!data.isNew, rollNumber: data.roll_number };
    } catch (e) {
      setError(e.message || String(e));
      setPhase('idle');
      return null;
    } finally {
      busyRef.current = false;
    }
  }, [onRolled]);

  return { phase, result, isNew, error, roll, rolling: phase !== 'idle' };
}
