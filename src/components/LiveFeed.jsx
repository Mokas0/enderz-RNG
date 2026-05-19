import { tierMeta } from '../lib/rollMath';

function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  return `${Math.round(s / 3600)}h ago`;
}

export default function LiveFeed({ events }) {
  return (
    <div className="live-feed">
      <div className="feed-label">LIVE FEED</div>
      <div className="feed-track">
        {events.length === 0 && (
          <span className="feed-empty">
            Waiting for a Legendary somewhere in the cosmos…
          </span>
        )}
        {events.map((e) => {
          const meta = tierMeta(e.rarity_tier);
          return (
            <span
              key={e._k}
              className={`feed-item rarity-${e.rarity}`}
              style={{ '--c': meta.glow }}
            >
              <span className="spark">✨</span>
              <b>{e.username || 'Anonymous'}</b> rolled{' '}
              <span className="feed-rarity">{e.rarity?.toUpperCase()}</span>{' '}
              “{e.aura_name}”
              <span className="feed-ago">— {ago(e.rolled_at)}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
