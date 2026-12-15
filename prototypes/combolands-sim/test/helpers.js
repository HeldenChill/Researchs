import { makeState, createPiece } from '../src/state.js';
import { initPiece } from '../src/words.js';

// '.' ground, 's' sand, '~' ocean; any other char is looked up in legend.
// legend value: 'Kind' (top piece on ground) or {kind, layer?, terrain?}.
export function fromAscii(lines, legend = {}, opts = {}) {
  const h = lines.length, w = lines[0].length;
  const s = makeState({ w, h, seed: opts.seed ?? 1, switches: opts.switches });
  const todo = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = lines[y][x];
      const cell = s.cells[y * w + x];
      if (ch === '.') cell.terrain = 'ground';
      else if (ch === 's') cell.terrain = 'sand';
      else if (ch === '~') cell.terrain = 'ocean';
      else {
        const spec = typeof legend[ch] === 'string' ? { kind: legend[ch] } : legend[ch];
        if (!spec) throw new Error(`no legend for '${ch}'`);
        cell.terrain = spec.terrain ?? 'ground';
        todo.push({ x, y, spec });
      }
    }
  }
  for (const { x, y, spec } of todo) {
    const p = createPiece(s, spec.kind, x, y, spec.layer ?? 'top');
    p.placedWeek = 0;
    initPiece(s, p);
  }
  s.events = [];
  return s;
}
