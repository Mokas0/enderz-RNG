import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, ensureSession } from './lib/supabase';
import { useRoll } from './hooks/useRoll';
import { useInventory } from './hooks/useInventory';
import { useLiveFeed } from './hooks/useLiveFeed';
import { useLuck } from './hooks/useLuck';
import RollArena from './components/RollArena';
import LiveFeed from './components/LiveFeed';
import Inventory from './components/Inventory';
import LuckBar from './components/LuckBar';
import ProfileModal from './components/ProfileModal';

export default function App() {
  const [playerId, setPlayerId] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bootError, setBootError] = useState(null);
  const [showInv, setShowInv] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [auto, setAuto] = useState(false);
  const autoTimer = useRef(null);

  const { events, cosmicFlash } = useLiveFeed();
  const { items, auraCount, refresh: refreshInv } = useInventory(playerId);
  const luck = useLuck(playerId);

  const loadProfile = useCallback(async (id) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (data) setProfile(data);
  }, []);

  const { phase, result, error, roll, rolling } = useRoll({
    onRolled: () => {
      refreshInv();
      luck.refresh();
      if (playerId) loadProfile(playerId);
    },
  });

  useEffect(() => {
    (async () => {
      try {
        const session = await ensureSession();
        const id = session.user.id;
        setPlayerId(id);
        // profile is created by a DB trigger; retry briefly if it lags
        for (let i = 0; i < 5; i++) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', id)
            .maybeSingle();
          if (data) {
            setProfile(data);
            break;
          }
          await new Promise((r) => setTimeout(r, 400));
        }
      } catch (e) {
        setBootError(e.message || String(e));
      }
    })();
  }, []);

  // auto-roll: pauses while a roll is animating
  useEffect(() => {
    if (!auto) return;
    if (rolling) return;
    const interval = luck.multiplier > 1 ? 2000 : 3000;
    autoTimer.current = setTimeout(() => roll(), interval);
    return () => clearTimeout(autoTimer.current);
  }, [auto, rolling, roll, luck.multiplier]);

  const rarestTier = items.reduce(
    (m, i) => Math.max(m, i.auras?.rarity_tier || 0),
    0
  );
  const rarestName =
    items.find((i) => i.auras?.rarity_tier === rarestTier)?.auras?.rarity ||
    '—';

  if (bootError) {
    return (
      <div className="boot-error">
        <h1>Cosmic interference</h1>
        <p>{bootError}</p>
        <p className="dim">Check Supabase env vars and that anonymous auth is enabled.</p>
      </div>
    );
  }

  return (
    <div className={`app ${cosmicFlash ? 'cosmic-flash' : ''}`}>
      <div className="starfield" />
      <header className="topbar">
        <div className="logo">✦ AURA<span>RNG</span></div>
        <div className="top-actions">
          <button onClick={() => setShowProfile(true)}>
            👤 {profile?.username || '…'}
          </button>
          <button onClick={() => setShowInv(true)}>🎒 Inventory</button>
        </div>
      </header>

      <main className="stage">
        <RollArena phase={phase} result={result} />

        <div className="controls">
          <button
            className="roll-btn"
            onClick={() => roll()}
            disabled={rolling}
          >
            🎲 ROLL
          </button>
          <button
            className={`auto-btn ${auto ? 'on' : ''}`}
            onClick={() => setAuto((a) => !a)}
          >
            ⚡ AUTO-ROLL {auto ? 'ON' : 'OFF'}
          </button>
        </div>

        {error && <div className="roll-error">{error}</div>}

        <div className="stat-strip">
          <span>
            Luck <b>×{luck.multiplier}</b>
          </span>
          <span>
            Rolls <b>{profile?.total_rolls ?? 0}</b>
          </span>
          <span>
            Rarest <b className={`rarity-${rarestName}`}>{rarestName.toUpperCase()}</b>
          </span>
        </div>

        <LuckBar luck={luck} />
      </main>

      <LiveFeed events={events} />

      {luck.reward > 0 && (
        <div className="reward-pop" onClick={luck.clearReward}>
          <div className="reward-card">
            <h3>Welcome back ✦</h3>
            <p>
              You earned <b>{luck.reward}</b> Lucky Potion
              {luck.reward > 1 ? 's' : ''} while away.
            </p>
            <button onClick={luck.clearReward}>Claim</button>
          </div>
        </div>
      )}

      <Inventory
        open={showInv}
        onClose={() => setShowInv(false)}
        items={items}
        auraCount={auraCount}
      />
      <ProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        profile={profile}
        items={items}
        onProfile={setProfile}
      />
    </div>
  );
}
