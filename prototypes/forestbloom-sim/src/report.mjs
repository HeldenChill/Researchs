// node src/report.mjs <seeds> [key=value ...] : markdown table over seeds 1..N with config overrides.
import { CONFIG } from './config.js';
import { runGame } from './run.js';

const [n = '20', ...over] = process.argv.slice(2);
const cfg = { ...CONFIG };
for (const kv of over) { const [k, v] = kv.split('='); cfg[k] = v.includes(',') ? v.split(',').map(Number) : Number(v); }
const t0 = Date.now();
const rows = [];
for (let seed = 1; seed <= Number(n); seed++) rows.push(runGame(seed, cfg));
const ms = Date.now() - t0;
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
console.log(`config overrides: ${over.join(' ') || 'none'}; ${rows.length} runs in ${ms} ms\n`);
console.log('| seed | Vitality by year | years passed | births | distinct born | top line (share) | blight snags | max chain |');
console.log('|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.seed} | ${r.vitalityByYear.join(', ')} | ${r.yearsPassed} | ${r.births} | ${r.distinctTypes} | ${r.topLine} (${(r.topLineShare * 100).toFixed(0)}%) | ${r.blightSnags} | ${r.maxChain} |`);
const byYear = [0, 1, 2, 3].map((y) => med(rows.filter((r) => r.vitalityByYear[y] !== undefined).map((r) => r.vitalityByYear[y])));
console.log(`\n**Summary:** win rate ${rows.filter((r) => r.won).length}/${rows.length}; median Vitality at year ends ${byYear.join(', ')}; median births ${med(rows.map((r) => r.births))}; median blight snags ${med(rows.map((r) => r.blightSnags))}; median max chain ${med(rows.map((r) => r.maxChain))}`);
