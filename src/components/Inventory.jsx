import { useMemo, useState } from 'react';
import AuraCard from './AuraCard';

const SORTS = {
  rarity: (a, b) => (b.auras?.rarity_tier || 0) - (a.auras?.rarity_tier || 0),
  date: (a, b) => new Date(b.obtained_at) - new Date(a.obtained_at),
  name: (a, b) => (a.auras?.name || '').localeCompare(b.auras?.name || ''),
};

export default function Inventory({ open, onClose, items, auraCount }) {
  const [sort, setSort] = useState('rarity');

  const sorted = useMemo(
    () => [...items].sort(SORTS[sort]),
    [items, sort]
  );

  const rarest = useMemo(() => {
    let best = null;
    for (const it of items) {
      if (!best || (it.auras?.rarity_tier || 0) > (best.auras?.rarity_tier || 0))
        best = it;
    }
    return best;
  }, [items]);

  const luckyRoll = useMemo(() => {
    if (!rarest) return null;
    return rarest.roll_number;
  }, [rarest]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal inventory" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>COLLECTION</h2>
          <button className="x" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="inv-stats">
          <span>
            <b>{new Set(items.map((i) => i.auras?.id)).size}</b> / {auraCount}{' '}
            auras
          </span>
          <span>
            Rarest: <b>{rarest?.auras?.name || '—'}</b>
          </span>
          <span>
            Lucky Roll: <b>{luckyRoll ? `#${luckyRoll}` : '—'}</b>
          </span>
          <div className="sort-tabs">
            {Object.keys(SORTS).map((k) => (
              <button
                key={k}
                className={sort === k ? 'on' : ''}
                onClick={() => setSort(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="inv-grid">
          {sorted.length === 0 && (
            <div className="inv-empty">No auras yet. Go roll!</div>
          )}
          {sorted.map((it) => (
            <AuraCard
              key={it.id}
              aura={it.auras}
              mini
              count={it.count || 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
