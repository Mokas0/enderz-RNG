import { ITEM_META } from '../hooks/useLuck';

function fmt(s) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function LuckBar({ luck }) {
  const { available, multiplier, secondsLeft, activate } = luck;

  const grouped = available.reduce((acc, it) => {
    acc[it.item_type] = acc[it.item_type] || [];
    acc[it.item_type].push(it);
    return acc;
  }, {});

  return (
    <div className="luck-bar">
      <div className={`luck-now ${multiplier > 1 ? 'boosted' : ''}`}>
        LUCK <b>×{multiplier}</b>
        {secondsLeft > 0 && <span className="luck-timer">{fmt(secondsLeft)}</span>}
      </div>
      <div className="potions">
        {Object.entries(ITEM_META).map(([type, meta]) => {
          const list = grouped[type] || [];
          return (
            <button
              key={type}
              className="potion"
              disabled={list.length === 0}
              onClick={() => list[0] && activate(list[0])}
              title={`${meta.label} — ×${meta.mult} for ${
                meta.durationMs / 60000
              } min`}
            >
              {meta.label} ×{meta.mult}
              <span className="potion-count">{list.length}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
