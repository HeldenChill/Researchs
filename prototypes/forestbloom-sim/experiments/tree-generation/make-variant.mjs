// node make-variant.mjs : copies ../../src to variants/<name>/ and applies exact replacements. src is never changed.
// Each anchor must occur exactly once, else the variant is not written.
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';

export const VARIANTS = {
  // Instrument only: stop a chain once births pass 5000 in one scope and flag the game. Identical below that.
  guard: [['waves.js',
    "    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }",
    "    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }\n    if (state.born.length > 5000) { state.stats.runaway = true; break; }"]],
  // Fig study 2026-12-18: guard plus counters only (who removed what, which deaths made blight). Same game as guard.
  guardtrace: [['waves.js',
    "    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }",
    "    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }\n    if (state.born.length > 5000) { state.stats.runaway = true; break; }"],
  ['waves.js',
    "if (cell.tree) { const dead = cell.tree; killTree(state, dead, 'removed');",
    "if (cell.tree) { const dead = cell.tree; const tr = (state.stats.trace ??= {}); const who = tree.genome.name.includes(' x ') ? 'hybrid' : tree.genome.name; (tr.removedBy ??= {})[who] = (tr.removedBy[who] ?? 0) + 1; killTree(state, dead, 'removed');"],
  ['waves.js',
    "else { const from = cell.snag.fromId ?? null; cell.snag = null;",
    "else { const tr = (state.stats.trace ??= {}); const who = tree.genome.name.includes(' x ') ? 'hybrid' : tree.genome.name; (tr.clearedBy ??= {})[who] = (tr.clearedBy[who] ?? 0) + 1; tr.cleared = (tr.cleared ?? 0) + 1; if (cell.snag.blight) tr.clearedBlight = (tr.clearedBlight ?? 0) + 1; const from = cell.snag.fromId ?? null; cell.snag = null;"],
  ['season.js',
    "  if (blight) state.stats.blightSnags++;",
    "  if (blight) state.stats.blightSnags++;\n  { const tr = (state.stats.trace ??= {}); const k = cause + (blight ? '-blight' : ''); tr[k] = (tr[k] ?? 0) + 1; }"],
  ['season.js',
    "    state.stats.blightSnags++;\n  }\n  state.trees = state.trees.filter((t) => t.alive);",
    "    state.stats.blightSnags++;\n    { const tr = (state.stats.trace ??= {}); tr.spread = (tr.spread ?? 0) + 1; }\n  }\n  state.trees = state.trees.filter((t) => t.alive);"]],
  // TG-3 (owner 2026-12-18): follow doc 12, `on activate` hears activations inside its reach, not only its own.
  tg3: [['waves.js',
    "if (ev.affectedId === t.id && (r.when.every || r.when.on === 'activate')) rules.push(i);",
    "if ((ev.affectedId === t.id && r.when.every) || (r.when.on === 'activate' && (ev.affectedId === t.id || hears(state, t, r, ev.cell)))) rules.push(i);"]],
  // TG-5 (owner 2026-12-18): soil steps reach every cell in reach, empty and snag cells too.
  tg5: [['rules.js',
    "  const forced = rule.do.some((d) => d.verb === 'change' && d.op === 'create child');",
    "  if (rule.do.length && rule.do.every((d) => d.to === 'soil')) return cells;\n  const forced = rule.do.some((d) => d.verb === 'change' && d.op === 'create child');"]],
};

export function makeVariant(name) {
  const dir = new URL(`./variants/${name}/`, import.meta.url);
  const files = {};
  for (const [file, from, to] of VARIANTS[name]) {
    const text = (files[file] ?? readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
    const n = text.split(from).length - 1;
    if (n !== 1) throw new Error(`${name}: anchor in ${file} found ${n} times`);
    files[file] = text.replace(from, to);
  }
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(new URL('../../src/', import.meta.url), dir, { recursive: true });
  for (const [file, text] of Object.entries(files)) writeFileSync(new URL(file, dir), text);
  return dir;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) for (const n of (process.argv[2] ? [process.argv[2]] : Object.keys(VARIANTS))) console.log(n, makeVariant(n).pathname);
