import { useEffect, useState } from 'react';
import AuraCard from './AuraCard';
import { tierMeta } from '../lib/rollMath';

const SPIN_COLORS = [
  '#ffffff', '#4ade80', '#60a5fa', '#c084fc',
  '#fbbf24', '#f97316', '#67e8f9', '#a78bfa',
];

function GlitchName({ name }) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    setShown('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(name.slice(0, i));
      if (i >= name.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [name]);
  return (
    <span className="glitch" data-text={shown}>
      {shown}
    </span>
  );
}

export default function RollArena({ phase, result }) {
  const [spinColor, setSpinColor] = useState(SPIN_COLORS[0]);

  useEffect(() => {
    if (phase !== 'spinning') return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setSpinColor(SPIN_COLORS[i % SPIN_COLORS.length]);
    }, 70);
    return () => clearInterval(id);
  }, [phase]);

  const tier = result?.rarity_tier || 1;
  const dramatic = tier >= 5;
  const finalColor = result?.color_primary || '#ffffff';
  const showCard = phase === 'settle';

  return (
    <div className={`roll-arena phase-${phase} ${dramatic ? 'dramatic' : ''}`}>
      <div className="arena-vignette" />
      {(phase === 'reveal' || phase === 'settle') && dramatic && (
        <div className="bloom-flash" style={{ '--c': finalColor }} />
      )}

      {!showCard && (
        <div
          className="center-orb"
          style={{
            '--c':
              phase === 'spinning' || phase === 'anticipation'
                ? spinColor
                : phase === 'reveal'
                ? finalColor
                : '#1a1a2e',
          }}
        >
          <div className="orb-ring" />
          <div className="orb-ball" />
        </div>
      )}

      {phase === 'reveal' && result && (
        <div
          className="reveal-name"
          style={{ color: finalColor, textShadow: `0 0 24px ${finalColor}` }}
        >
          <GlitchName name={result.name} />
          <div className="reveal-rarity">{tierMeta(tier).label.toUpperCase()}</div>
        </div>
      )}

      {showCard && result && (
        <div className="settle-card">
          <AuraCard aura={result} isNew={result.__isNew} />
        </div>
      )}

      {phase === 'idle' && !result && (
        <div className="arena-hint">Press ROLL to tempt the cosmos</div>
      )}
      {phase === 'idle' && result && (
        <div className="settle-card resting">
          <AuraCard aura={result} />
        </div>
      )}
    </div>
  );
}
