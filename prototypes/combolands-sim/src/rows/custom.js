// Rows the CL-5 words cannot express. Each entry is reported as "outside the words".
import { orth4 } from '../geometry.js';
import { createPiece } from '../state.js';
import { initPiece, emptyLand } from '../words.js';
import { pieceAt } from '../state.js';

export const customRows = [
  { name: 'Slums', missing: 'a rule that acts once per connected group of same-kind pieces (the group is the unit), with a chance' },
];

function groupOf(s, piece) {
  const seen = new Set([piece.id]), out = [piece], stack = [piece];
  while (stack.length) {
    const p = stack.pop();
    for (const t of orth4(p.x, p.y, s.w, s.h)) {
      const q = pieceAt(s, t.x, t.y);
      if (q && q.kind === piece.kind && !seen.has(q.id)) { seen.add(q.id); out.push(q); stack.push(q); }
    }
  }
  return out.sort((a, b) => a.id - b.id);
}

export const customHandlers = {
  // Guide: once per connected group, 30% chance to create another Slums next to the group (orthogonal only).
  slumsSpread(s, piece) {
    const group = groupOf(s, piece);
    if (group[0].id !== piece.id) return { ok: false };
    if (s.rng.next() >= 0.3) return { ok: false };
    const seen = new Set(), cands = [];
    for (const m of group) for (const t of orth4(m.x, m.y, s.w, s.h)) {
      const k = `${t.x},${t.y}`;
      if (!seen.has(k) && emptyLand(s, t.x, t.y)) { seen.add(k); cands.push(t); }
    }
    if (!cands.length) return { ok: false };
    const t = s.rng.pick(cands);
    initPiece(s, createPiece(s, 'Slums', t.x, t.y, 'top', piece.id));
    return { ok: true };
  },
};
