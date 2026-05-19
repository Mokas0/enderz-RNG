import ParticleField from './ParticleField';
import { formatOdds } from '../lib/rollMath';

export default function AuraCard({ aura, isNew = false, mini = false, count = 1 }) {
  if (!aura) return null;
  const primary = aura.color_primary || '#ffffff';
  const tier = aura.rarity_tier || 1;

  return (
    <div
      className={`aura-card rarity-${aura.rarity} ${mini ? 'mini' : ''}`}
      style={{ '--primary': primary, '--secondary': aura.color_secondary || primary }}
    >
      <div className="aura-orb">
        <div className="orb-glow" />
        <div className="orb-core" />
        {!mini && <ParticleField color={primary} intensity={tier} size={200} />}
      </div>
      <div className="aura-name">{aura.name}</div>
      <div className="rarity-badge">{aura.rarity?.toUpperCase()}</div>
      {!mini && <div className="odds-label">{formatOdds(aura.weight)}</div>}
      {count > 1 && <div className="count-badge">×{count}</div>}
      {isNew && <div className="new-badge">✦ NEW</div>}
    </div>
  );
}
