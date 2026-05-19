// Client-side helpers. The authoritative roll happens in the `roll` edge
// function; this is only for previews, odds labels and tier styling.

export const RARITY_TIERS = [
  { tier: 1, name: 'common', label: 'Common', glow: '#ffffff' },
  { tier: 2, name: 'uncommon', label: 'Uncommon', glow: '#4ade80' },
  { tier: 3, name: 'rare', label: 'Rare', glow: '#60a5fa' },
  { tier: 4, name: 'epic', label: 'Epic', glow: '#c084fc' },
  { tier: 5, name: 'legendary', label: 'Legendary', glow: '#fbbf24' },
  { tier: 6, name: 'mythic', label: 'Mythic', glow: '#f97316' },
  { tier: 7, name: 'divine', label: 'Divine', glow: '#67e8f9' },
  { tier: 8, name: 'cosmic', label: 'Cosmic', glow: '#a78bfa' },
];

export function tierMeta(tier) {
  return RARITY_TIERS.find((t) => t.tier === tier) || RARITY_TIERS[0];
}

// Total weight of the seed registry is ~1,000,000, so weight maps cleanly
// to a "1 in N" odds label.
export function formatOdds(weight, totalWeight = 1_000_000) {
  const odds = Math.round(totalWeight / weight);
  if (odds >= 1000) return `1 in ${odds.toLocaleString()}`;
  return `1 in ${odds}`;
}

export function getPhaseMultiplier(rarityTier) {
  if (rarityTier >= 7) return 2.0;
  if (rarityTier >= 5) return 1.5;
  return 1.0;
}

export function previewRoll(auras, luck = 1.0) {
  const adjusted = auras.map((a) => ({
    ...a,
    adjustedWeight:
      a.rarity_tier <= 4 ? a.weight : Math.max(1, Math.floor(a.weight / luck)),
  }));
  const total = adjusted.reduce((s, a) => s + a.adjustedWeight, 0);
  let r = Math.random() * total;
  for (const a of adjusted) {
    r -= a.adjustedWeight;
    if (r <= 0) return a;
  }
  return adjusted[adjusted.length - 1];
}
