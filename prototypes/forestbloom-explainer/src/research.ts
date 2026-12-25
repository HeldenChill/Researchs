// Draws the Research section: numbers from research.json (counted from the saved sandbox games), trees from the sandbox's own list.
import data from './research.json';
import { sentenceTiles } from './vocab-page';
// @ts-ignore plain JS module from the simulator
import { genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
// @ts-ignore plain JS module from the simulator
import { GROUP_PRESETS } from '../../forestbloom-sim/src/presets.js';
// @ts-ignore plain JS module
import { NEW_TREES } from '../../forestbloom-sim/experiments/tree-groups/sandbox-trees.mjs';

const BOT: Record<string, [string, string]> = {
  farmer: ['Farmer', 'never plants a bred seed'], network: ['Network', 'plants bred seeds'], scorer: ['Tries every cell', 'picks the best reaction, 8 games'],
};
const set = (id: string, html: string) => { document.getElementById(id)!.innerHTML = html; };
const tiles = (g: any) => sentenceTiles(genomeToSentences(g)[0]);
const dot = (g: any) => `<span class="dot" style="--c:var(--${g.tags[0]})"></span>`;
const tree = (name: string) => NEW_TREES[name] ?? GROUP_PRESETS.find((g: any) => g.name === name);
const hears = (g: any) => g.rules.some((r: any) => r.when.on === 'neighbor planted');

// Ten squares are ten plantings; the last one may be part filled.
const ten = (share: number, label: string) =>
  `<div class="ten" role="img" aria-label="${label}: ${share} of 100 plantings answered" title="${share} of 100">` +
  Array.from({ length: 10 }, (_, i) => `<i style="--f:${Math.max(0, Math.min(100, (share - 10 * i) * 10))}%"></i>`).join('') + '</div>';

function answered() {
  set('r-answered', data.answered.map((a) => {
    const [name, note] = BOT[a.bot];
    const line = (label: string, share: number, cls = '') => `<div class="line${cls}"><span>${label}</span>${ten(share, `${name}, ${label}`)}<b>${share}%</b></div>`;
    return `<div class="bot"><div class="who">${name}<small>${note}</small></div><div>${line('today', a.today)}${line('with the two trees', a.set, ' new')}</div></div>`;
  }).join(''));
}

function swaps() {
  set('r-swaps', data.winner.map(([out, into]) => {
    const card = (name: string, head: string, cls: string) => `<div class="${cls}"><p>${head}</p><div class="who">${dot(tree(name))}${name}</div>${tiles(tree(name))}</div>`;
    return `<div class="swap">${card(out, 'Leaves the draw', 'out')}${card(into, 'Takes its place', 'in')}</div>`;
  }).join(''));
}

function ears() {
  const today = GROUP_PRESETS.map((g: any) => g.name);
  const after = today.map((n: string) => data.winner.find(([out]) => out === n)?.[1] ?? n);
  const line = (label: string, names: string[]) => {
    const heard = names.filter((n) => hears(tree(n))).length;
    return `<div class="ears"><p>${label}: <b>${heard} of ${names.length}</b> trees hear a planting</p><ul>` +
      names.map((n) => `<li${hears(tree(n)) ? ' class="heard"' : ''}>${n}</li>`).join('') + '</ul></div>';
  };
  set('r-ears', line('Today', today) + line('With the two trees', after));
}

function newTrees() {
  const span = 40; // the longest bar, in points of answered share
  set('r-trees', data.trees.map((t) =>
    `<tr><th scope="row">${dot(NEW_TREES[t.name])}${t.name}</th><td>${tiles(NEW_TREES[t.name])}</td>` +
    `<td class="bar" title="${t.name}: ${t.gain > 0 ? '+' : ''}${t.gain} points"><span><i class="${t.gain > 0 ? 'up' : 'down'}" style="--w:${(Math.abs(t.gain) / span) * 100}%"></i></span>` +
    `<b>${t.gain > 0 ? '+' : t.gain < 0 ? '−' : ''}${Math.abs(t.gain)}</b></td><td class="n">${t.inside} of ${t.places}</td></tr>`).join(''));
}

// One bar of a small diagram: label, bar (share of the longest), value.
const track = (label: string, of: number, value: string, colour = '') =>
  `<div class="track"><span>${label}</span><i style="--w:${Math.round(100 * of)}%${colour && `;--c:var(--${colour})`}"></i><b>${value}</b></div>`;

function diagrams() {
  const s = data.screen;
  const rounds: [string, number][] = [
    ['One new tree in one place', s.singles], ['inside the limits', s.singlesInside], ['Two or three together', s.groups],
    ['inside the limits', s.groupsInside], ['Best three, on new games', 3], ['passes every rule', 1],
  ];
  set('r-funnel', rounds.map(([label, n], i) => track(label, n / s.singles, `${n}`, i % 2 ? 'ink' : 'muted')).join(''));
  const lane = (title: string, trees: typeof data.trees, colour: string) => `<p class="lane">${title}</p>` +
    trees.map((t) => track(t.name, Math.abs(t.gain) / data.trees[0].gain, `${t.gain > 0 ? '+' : t.gain < 0 ? '−' : ''}${Math.abs(t.gain)}`, colour)).join('');
  set('r-lanes', `<p>Change in plantings answered, in points out of 100.</p>` +
    lane('Acts on a planting', data.trees.filter((t) => hears(NEW_TREES[t.name])), 'select') +
    lane('Waits for a death or a year', data.trees.filter((t) => !hears(NEW_TREES[t.name])), 'muted'));
  const b = data.price.bred;
  set('r-bred', track('Today: points from bred trees', b[0] / 100, `${b[0]}%`, 'muted') + track('With the two swaps', b[1] / 100, `${b[1]}%`, 'change'));
  const names = data.keep.map((k) => `${k.into.replace('Planting ', 'planting ')} for ${k.out}`);
  set('r-keep', names.join(', '));
}

function events() {
  const e = data.events, both = (v: number[][]) => v.map(([a, b]) => `${a} to ${b}%`).join('; ');
  set('r-ev-best', e.best.map((b) => {
    const why = [...new Set(b.missed.flat())];
    return `<tr><th scope="row">${b.event}</th><td>${b.into} for ${b.out}</td><td class="n">${both(b.answered)}</td>` +
      `<td class="n">${b.score.map((x) => `× ${x.toFixed(2)}`).join('; ')}</td><td>${b.wins ? 'passes' : `misses: ${why.join(', ')}`}</td></tr>`;
  }).join(''));
  set('r-ev-trees', e.trees.map((t) => `<tr><th scope="row">${dot(t.rule)}${t.name}</th><td>${tiles(t.rule)}</td><td class="n">${t.inside} of ${t.places}</td></tr>`).join(''));
  set('r-ev-games', e.games.toLocaleString('en-US'));
}

function price() {
  const p = data.price, x = (n: number) => `× ${n.toFixed(2)}`;
  const rows: [string, string, string][] = [
    ['Score against today: Farmer', '× 1.00', x(p.score[0])],
    ['Score against today: Network', '× 1.00', x(p.score[1])],
    ['Score against today: Tries every cell', '× 1.00', x(p.score[2])],
    ['Chains of 3 steps or more in a game: Farmer', p.chains[0][0].toFixed(1), p.chains[0][1].toFixed(1)],
    ['Chains of 3 steps or more in a game: Network', p.chains[1][0].toFixed(1), p.chains[1][1].toFixed(1)],
    ['Network: points made by bred trees', `${p.bred[0]}%`, `${p.bred[1]}%`],
    ['Network: the most planted sort, of all bred trees', `${p.oneSort[0]}%`, `${p.oneSort[1]}%`],
    ['Network: plantings in a game', `${p.plantings[0]}`, `${p.plantings[1]}`],
    ['Network: games with 0 points, of 100', `${p.zero[0]}`, `${p.zero[1]}`],
  ];
  set('r-price', rows.map(([what, a, b]) => `<tr><th scope="row">${what}</th><td class="n">${a}</td><td class="n">${b}</td></tr>`).join(''));
}

export function renderResearch(): void {
  answered();
  swaps();
  ears();
  newTrees();
  price();
  diagrams();
  events();
  const c = data.calm;
  set('r-games', data.games.toLocaleString('en-US'));
  set('r-calm', `${c.answered[0]}% and ${c.answered[1]}% of plantings answered (Farmer, Network), score × ${c.score[0].toFixed(2)} and × ${c.score[1].toFixed(2)}. ` +
    `Farmer’s chains of 3 steps or more fall from ${c.chains[0]} to ${c.chains[1]} a game.`);
}
