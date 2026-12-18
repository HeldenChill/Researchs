// Absorb juice styles for shape D phase 2: one woken tree hands its share back to one waker.
// Each style only draws the trip; View.absorb adds the shared landing (squash, ring, sparks, +value).
import { VERB } from '../theme';
import type { P, View } from './view';

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeInCubic = (p: number) => p ** 3;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const easeOutBack = (p: number) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (p: number) => Math.max(0, Math.min(1, p));
// Point on an arc from A to B that bulges by `lift` pixels (gravity-style, principle 7).
const arc = (A: P, B: P, t: number, lift: number) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t) - Math.sin(Math.PI * t) * lift });

type Style = (v: View, a: P, b: P, text: string, d: number) => Promise<void>;

export const JUICE_NAMES = {
  slingshot: 'Slingshot: wind up, launch, squash',
  orbs: 'Orb burst: value splits into orbs',
  comet: 'Comet: glowing streak with a tail',
  vine: 'Root vine: a root grows, sap pulses along it',
  swirl: 'Magnet swirl: sparks spiral in',
  ripple: 'Implode: rings collapse into the waker',
  hop: 'Coin hop: the number bounces over',
} as const;
export type Juice = keyof typeof JUICE_NAMES;

export const JUICE: Record<Juice, Style> = {
  // Anticipation: the giver shrinks back, then the pill launches on a high arc, stretching with speed.
  slingshot(v, a, b, text, d) {
    const t = v.tok(a);
    return v.play(d * 1.1, (g, p) => {
      const { A, B, c } = v.ends(a, b);
      if (t) t.scale = p < 0.3 ? 1 - 0.22 * Math.sin((Math.PI / 2) * (p / 0.3)) : p < 0.45 ? lerp(0.78, 1.08, (p - 0.3) / 0.15) : p >= 1 ? 1 : lerp(1.08, 1, (p - 0.45) / 0.55);
      if (p < 0.3) { const back = 0.18 * c * Math.sin((Math.PI / 2) * (p / 0.3)); const dx = A.x - B.x, dy = A.y - B.y, L = Math.hypot(dx, dy) || 1; v.pill(g, A.x + (dx / L) * back, A.y - c * 0.5 + (dy / L) * back, text, 0.9, 0.9); return; }
      const q = easeInCubic(clamp((p - 0.3) / 0.7) * 0.6 + 0.4 * clamp((p - 0.3) / 0.7)), o = arc({ x: A.x, y: A.y - c * 0.5 }, B, q, c * 1.3);
      const speed = Math.sin(Math.PI * q);
      v.pill(g, o.x, o.y, text, 1 + 0.35 * speed, 1 - 0.25 * speed); // stretch along travel, conserve area
    });
  },
  // Follow-through: 6 orbs leave together but land staggered, each on its own arc.
  orbs(v, a, b, text, d) {
    const n = 6, seeds = Array.from({ length: n }, (_, i) => ({ lag: i * 0.07, lift: 0.4 + Math.random() * 1.1, side: (Math.random() - 0.5) * 0.9 }));
    return v.play(d * 1.2, (g, p) => {
      const { A, B, c } = v.ends(a, b);
      if (p < 0.2) v.pill(g, A.x, A.y - c * 0.5, text, 1 + p, 1 + p, 1 - p * 5);
      for (const s of seeds) {
        const q = easeInOutCubic(clamp((p - 0.12 - s.lag) / (0.88 - 0.07 * n)));
        if (q <= 0 || q >= 1) continue;
        const o = arc(A, B, q, c * s.lift), side = Math.sin(Math.PI * q) * c * s.side;
        g.globalAlpha = 1; g.fillStyle = VERB.add; g.beginPath(); g.arc(o.x + side, o.y, c * 0.09 * (1 - 0.4 * q), 0, 7); g.fill();
        g.fillStyle = '#FFD23F'; g.beginPath(); g.arc(o.x + side, o.y, c * 0.04, 0, 7); g.fill();
      }
    });
  },
  // A bright head with a fading tail of past positions; fast in, no easing at impact.
  comet(v, a, b, text, d) {
    return v.play(d, (g, p) => {
      const { A, B, c } = v.ends(a, b), q = easeInCubic(p) * 0.7 + p * 0.3;
      for (let k = 12; k >= 0; k--) {
        const tq = Math.max(0, q - k * 0.025), o = arc(A, B, tq, c * 0.6);
        g.globalAlpha = (1 - k / 13) * 0.85; g.fillStyle = k ? VERB.add : '#FFD23F';
        g.beginPath(); g.arc(o.x, o.y, c * (0.13 - k * 0.008), 0, 7); g.fill();
      }
      const o = arc(A, B, q, c * 0.6);
      v.pill(g, o.x, o.y - c * 0.38, text, 0.8, 0.8, Math.min(1, p * 4));
    });
  },
  // A root grows along a curve (masked reveal), then sap beads travel it and the root withers.
  vine(v, a, b, text, d) {
    return v.play(d * 1.4, (g, p) => {
      const { A, B, c } = v.ends(a, b), grow = easeOutCubic(clamp(p / 0.4)), fade = 1 - clamp((p - 0.8) / 0.2);
      const pt = (t: number) => { const o = arc(A, B, t, c * 0.35); return { x: o.x + Math.sin(t * Math.PI * 3) * c * 0.08, y: o.y }; };
      g.globalAlpha = fade; g.strokeStyle = '#5E7F3A'; g.lineWidth = c * 0.09; g.lineCap = 'round';
      g.beginPath(); for (let t = 0; t <= grow + 1e-6; t += 0.02) { const o = pt(t); t ? g.lineTo(o.x, o.y) : g.moveTo(o.x, o.y); } g.stroke();
      g.fillStyle = '#7FAE4B';
      for (const t of [0.3, 0.6]) if (grow > t) { const o = pt(t), s = c * 0.1 * easeOutBack(clamp((grow - t) / 0.2)); g.beginPath(); g.ellipse(o.x, o.y - s, s * 0.6, s, 0.6, 0, 7); g.fill(); }
      for (let k = 0; k < 3; k++) {
        const q = clamp((p - 0.35 - k * 0.1) / 0.4);
        if (q <= 0 || q >= 1) continue;
        const o = pt(easeInOutCubic(q)); g.fillStyle = k ? VERB.add : '#FFD23F'; g.beginPath(); g.arc(o.x, o.y, c * 0.08, 0, 7); g.fill();
      }
      if (p > 0.35 && p < 0.8) { const o = pt(easeInOutCubic((p - 0.35) / 0.45)); v.pill(g, o.x, o.y - c * 0.35, text, 0.8, 0.8); }
    });
  },
  // Sparks lift off in a ring around the giver, then spiral into the waker like iron filings to a magnet.
  swirl(v, a, b, text, d) {
    const n = 14, parts = Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2, r: 0.5 + Math.random() * 0.4 }));
    return v.play(d * 1.3, (g, p) => {
      const { A, B, c } = v.ends(a, b), out = easeOutCubic(clamp(p / 0.3)), q = easeInCubic(clamp((p - 0.25) / 0.75));
      for (const s of parts) {
        const spin = s.a + q * Math.PI * 3, rad = c * s.r * out * (1 - q);
        const cx = lerp(A.x, B.x, q), cy = lerp(A.y, B.y, q);
        g.globalAlpha = 1; g.fillStyle = s.r > 0.7 ? '#FFD23F' : VERB.add;
        g.beginPath(); g.arc(cx + Math.cos(spin) * rad, cy + Math.sin(spin) * rad, c * 0.05, 0, 7); g.fill();
      }
      v.pill(g, lerp(A.x, B.x, q), lerp(A.y, B.y, q) - c * 0.55, text, 0.85, 0.85, 1 - q * 0.7);
    });
  },
  // Rings pulse out of the giver, travel, and collapse into the waker (implosion, then the shared shockwave).
  ripple(v, a, b, text, d) {
    return v.play(d * 1.2, (g, p) => {
      const { A, B, c } = v.ends(a, b);
      for (let k = 0; k < 3; k++) {
        const q = clamp((p - k * 0.12) / 0.76);
        if (q <= 0 || q >= 1) continue;
        const o = { x: lerp(A.x, B.x, easeInOutCubic(q)), y: lerp(A.y, B.y, easeInOutCubic(q)) };
        const r = c * (0.15 + 0.45 * Math.sin(Math.PI * q));
        g.globalAlpha = 0.9 - k * 0.25; g.strokeStyle = k ? VERB.add : '#FFD23F'; g.lineWidth = 4 - k;
        g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.stroke();
      }
      const q = easeInOutCubic(clamp(p / 0.88));
      v.pill(g, lerp(A.x, B.x, q), lerp(A.y, B.y, q), text, 1 - 0.3 * q, 1 - 0.3 * q);
    });
  },
  // The pill flips like a coin and bounces over in two gravity hops, squashing on each touch.
  hop(v, a, b, text, d) {
    return v.play(d * 1.3, (g, p) => {
      const { A, B, c } = v.ends(a, b), mid = { x: lerp(A.x, B.x, 0.6), y: lerp(A.y, B.y, 0.6) };
      const first = p < 0.6, q = first ? p / 0.6 : (p - 0.6) / 0.4;
      const o = first ? arc(A, mid, q, c * 1.1) : arc(mid, B, q, c * 0.5);
      const touch = Math.max(0, 1 - Math.min(Math.abs(p - 0.6), p) / 0.06); // squash near each landing
      const flip = Math.cos(p * Math.PI * 4);
      v.pill(g, o.x, o.y - c * 0.3, text, Math.max(0.15, Math.abs(flip)) * (1 + 0.25 * touch), 1 - 0.3 * touch);
    });
  },
};
