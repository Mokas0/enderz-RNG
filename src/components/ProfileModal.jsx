import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import AuraCard from './AuraCard';

export default function ProfileModal({ open, onClose, profile, items, onProfile }) {
  const [name, setName] = useState('');
  const [showcase, setShowcase] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.username || '');
      setShowcase(profile.showcase || []);
    }
  }, [profile]);

  if (!open || !profile) return null;

  const owned = items.map((i) => i.auras).filter(Boolean);
  const rarest = owned.reduce(
    (b, a) => (!b || a.rarity_tier > b.rarity_tier ? a : b),
    null
  );

  function togglePin(id) {
    setShowcase((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  async function save() {
    setSaving(true);
    const { data, error } = await supabase
      .from('profiles')
      .update({ username: name.trim() || profile.username, showcase })
      .eq('id', profile.id)
      .select()
      .single();
    setSaving(false);
    if (!error && data) {
      onProfile?.(data);
      onClose();
    }
  }

  const pinned = owned.filter((a) => showcase.includes(a.id));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal profile" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>PROFILE</h2>
          <button className="x" onClick={onClose}>
            ✕
          </button>
        </div>

        <label className="field">
          <span>Username</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
        </label>

        <div className="prof-stats">
          <div>
            <span>Total Rolls</span>
            <b>{profile.total_rolls ?? 0}</b>
          </div>
          <div>
            <span>Auras</span>
            <b>{new Set(owned.map((a) => a.id)).size}</b>
          </div>
          <div>
            <span>Rarest</span>
            <b>{rarest?.name || '—'}</b>
          </div>
        </div>

        <div className="showcase">
          <div className="showcase-head">
            Showcase <small>(pin up to 3)</small>
          </div>
          <div className="showcase-row">
            {pinned.length === 0 && (
              <span className="inv-empty">Pick auras below to show off.</span>
            )}
            {pinned.map((a) => (
              <AuraCard key={a.id} aura={a} mini />
            ))}
          </div>
        </div>

        <div className="picker-grid">
          {owned.map((a) => (
            <button
              key={a.id}
              className={`pick ${showcase.includes(a.id) ? 'on' : ''}`}
              onClick={() => togglePin(a.id)}
            >
              <AuraCard aura={a} mini />
            </button>
          ))}
        </div>

        <button className="save-btn" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
