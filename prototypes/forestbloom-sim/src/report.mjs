// node src/report.mjs <seeds> [key=value ...] : markdown table over seeds 1..N with config overrides.
import { CONFIG } from './config.js';
import { runGame } from './run.js';
import { greedyAgent, makePlannerAgent } from './agent.js';

const [n = '20', ...over] = process.argv.slice(2);
const cfg = { ...CONFIG };
let agent = greedyAgent;
let start = 1;
for (const kv of over) { const [k, v] = kv.split('='); if (k === 'start') { start = Number(v); continue; }
  if (k === 'agent') { agent = v === 'planner' ? makePlannerAgent() : greedyAgent; continue; } cfg[k] = v.includes(',') ? v.split(',').map(Number) : isFinite(Number(v)) ? Number(v) : v; }
const t0 = Date.now();
const rows = [];
for (let seed = start; seed < start + Number(n); seed++) rows.push(runGame(seed, cfg, agent));
const ms = Date.now() - t0;
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
console.log(`config overrides: ${over.join(' ') || 'none'}; ${rows.length} runs in ${ms} ms\n`);
console.log('| seed | Vitality at years 4, 8, 12, 16, 20 | years passed | births | distinct born | top line (share) | blight snags | max chain |');
console.log('|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.seed} | ${[3, 7, 11, 15, 19].map((y) => r.vitalityByYear[y] ?? '-').join(', ')} | ${r.yearsPassed} | ${r.births} | ${r.distinctTypes} | ${r.topLine} (${(r.topLineShare * 100).toFixed(0)}%) | ${r.blightSnags} | ${r.maxChain} |`);
const byYear = [3, 7, 11, 15, 19].map((y) => med(rows.filter((r) => r.vitalityByYear[y] !== undefined).map((r) => r.vitalityByYear[y])));
console.log(`\nmedian trees at end ${med(rows.map((r) => r.treesAtEnd))}; median max level ${med(rows.map((r) => r.maxLevel))}; median groves ${med(rows.map((r) => r.groves))}; median seeds ${med(rows.map((r) => r.seeds))}`);
const share = (r) => (r.gainPlayer + r.gainAuto ? r.gainPlayer / (r.gainPlayer + r.gainAuto) : 0);
console.log(`\nwaves engine: median final Vitality ${med(rows.map((r) => r.finalVitality))}; median max waves ${med(rows.map((r) => r.maxWaves))}; median player-started share ${(med(rows.map(share)) * 100).toFixed(0)}%; median fizzles ${med(rows.map((r) => r.fizzles))}; wave cap hits total ${rows.reduce((a, r) => a + r.waveCapHits, 0)}`);
console.log(`\n**Summary:** win rate ${rows.filter((r) => r.won).length}/${rows.length}; median Vitality at years 4, 8, 12, 16, 20: ${byYear.join(', ')}; median births ${med(rows.map((r) => r.births))}; median blight snags ${med(rows.map((r) => r.blightSnags))}; median max chain ${med(rows.map((r) => r.maxChain))}`);
