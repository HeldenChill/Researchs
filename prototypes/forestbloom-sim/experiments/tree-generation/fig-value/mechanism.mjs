// What happened in the 30 screened winners (historical). node fig-value/mechanism.mjs -> winners.csv + counts
import { writeFileSync } from 'node:fs';
import { load, diff } from './explore.mjs';
import { readFileSync } from 'node:fs';
const X = load('hist-'), Y = load('hidden-'), W = JSON.parse(readFileSync(new URL('../results/audit/fig-winners.json', import.meta.url), 'utf8')).filter((x) => x.t > 2.09);
const find = (C, w) => C.find((c) => c.roster === w.roster && c.seed === w.seed && c.season === w.season), r = (d) => (d ? Math.exp(d.m).toFixed(2) : ''), T = (d) => d && d.m > 0.05 && d.m / (d.se || 1e-9) > 2.093;
const rows = ['roster,seed,season_index,follower,branch,earlier_ratio,fixed_vs_skip,hidden_vs_skip,hidden_vs_avoid,hidden_vs_body,same_cell_as_other_branch,blight_touches,adj_broadleaf,min_left,max_left,fig_kills_hidden'], ids = {};
const cnt = { results: W.length, fixedClear: 0, hiddenClear: 0, beatsAvoid: 0, beatsBody: 0, noKills: 0 };
const add = (k, w) => (ids[k] ??= new Set()).add(`${w.roster}${w.seed}/${w.season}`);
for (const w of W) { const a = find(X, w), b = find(Y, w), body = w.branch === 'safe' ? 'bodySafe' : 'bodySacrifice', d = (c, q) => diff(c, w.follower, w.branch, q), k = a.cells[w.branch], R = b.res[`${w.follower}:${w.branch}`], same = !!a.cells.safe && a.cells.safe.x === a.cells.sacrifice.x && a.cells.safe.y === a.cells.sacrifice.y;
  rows.push([w.roster, w.seed, w.season, w.follower, w.branch, w.freshRatio.toFixed(2), r(d(a, 'skip')), r(d(b, 'skip')), r(d(b, 'avoid')), r(d(b, body)), +same, k.blightHere, k.adjBroad, k.minLeft, k.maxLeft, R.kills].join(','));
  add('all', w); if (T(d(a, 'skip'))) { cnt.fixedClear++; add('fixedClear', w); } const h = T(d(b, 'skip')); if (h) { cnt.hiddenClear++; add('hiddenClear', w); if (T(d(b, 'avoid'))) { cnt.beatsAvoid++; add('hidden+avoid', w); if (T(d(b, body))) { cnt.beatsBody++; add('hidden+avoid+body', w); if (R.kills >= 0.5) add('hidden+avoid+body+kills', w); } } if (R.kills < 0.1) { cnt.noKills++; add('hiddenClear,noKills', w); } } }
writeFileSync(new URL('../results/fig-value/winners.csv', import.meta.url), rows.join('\n') + '\n');
console.log(cnt); for (const [k, v] of Object.entries(ids)) console.log(k, v.size, v.size < 12 ? [...v].join(' ') : '');
