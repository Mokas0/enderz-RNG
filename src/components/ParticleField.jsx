import { useEffect, useRef } from 'react';

// Lightweight canvas particle emitter. `intensity` scales with rarity tier.
export default function ParticleField({ color = '#ffffff', intensity = 1, size = 220 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const count = Math.min(140, 14 + intensity * 16);
    const cx = size / 2;
    const cy = size / 2;
    const particles = Array.from({ length: count }, () => spawn());

    function spawn() {
      const a = Math.random() * Math.PI * 2;
      const speed = 0.3 + Math.random() * (0.6 + intensity * 0.25);
      return {
        x: cx,
        y: cy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0,
        max: 60 + Math.random() * 80,
        r: 0.8 + Math.random() * (1 + intensity * 0.4),
      };
    }

    let raf;
    function frame() {
      ctx.clearRect(0, 0, size, size);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;
        const t = 1 - p.life / p.max;
        if (p.life >= p.max) Object.assign(p, spawn());
        ctx.globalAlpha = Math.max(0, t) * 0.9;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(raf);
  }, [color, intensity, size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size, position: 'absolute', inset: 0, margin: 'auto' }}
    />
  );
}
