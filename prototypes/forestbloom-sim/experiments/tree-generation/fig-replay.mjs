// Print one paired replay, season by season. ENGINE=guardtrace node fig-replay.mjs A farmer 7 [seasons]
const { tracedGame, firstDivergence, FIG } = await import('./fig-study.mjs');
const { ROSTERS, withoutIndex } = await import('./rosters.mjs');
const [r, bot, seed, n = 40] = process.argv.slice(2);
const full = ROSTERS[r](), fi = full.findIndex((t) => t.name === FIG);
const f = tracedGame(+seed, full, bot), i = tracedGame(+seed, withoutIndex(full, fi), bot);
const nm = (k) => (k === fi ? 'FIG' : full[k]?.name.slice(0, 4) ?? '?');
console.log(`${r} ${bot} seed ${seed}: fig ${Math.round(f.vitality)} (${f.end}) inert ${Math.round(i.vitality)} (${i.end}) first divergence ${JSON.stringify(firstDivergence(f, i))}`);
console.log('s  | hand            played       | FIG arm: vit trees blight figKill spread births | INERT arm: vit trees blight spread births');
for (let k = 0; k < Math.min(+n, f.rows.length, i.rows.length); k++) {
  const a = f.rows[k], b = i.rows[k];
  console.log(`${String(k).padStart(2)} | ${a.hand.map(nm).join(' ').padEnd(15)} ${a.played.map(nm).join(' ').padEnd(12)} | ${String(Math.round(a.vit)).padStart(7)} ${String(a.trees).padStart(3)} ${String(a.blight).padStart(3)} ${String(a.figKills).padStart(3)} ${String(a.spread).padStart(4)} ${String(a.births).padStart(4)} | ${String(Math.round(b.vit)).padStart(7)} ${String(b.trees).padStart(3)} ${String(b.blight).padStart(3)} ${String(b.spread).padStart(4)} ${String(b.births).padStart(4)}`);
}
