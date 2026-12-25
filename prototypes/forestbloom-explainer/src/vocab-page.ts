// Renders the trees, words, sentences and the example table from the simulator: one source of truth.
// Every sentence on the page is drawn the same way: a row of tiles, coloured by slot; DO tiles take their verb colour.
// @ts-ignore plain JS module from the simulator
import { WORDS, WORLD_SENTENCES, PLAYER_SENTENCES, LAWS, genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
// @ts-ignore plain JS module from the simulator
import { REACTION_PRESETS } from '../../forestbloom-sim/src/presets.js';
// @ts-ignore plain JS module
import { TREES, GROUPS_OF, chain } from './today.mjs';

// Words whose meaning is movement: id -> scene key in scenes/words.tsx.
const ANIMATED: Record<string, string> = {
  'FBW-6': 'every', 'FBW-18': 'on', 'FBW-19': 'reaches', 'FBW-8': 'range', 'FBW-9': 'roots', 'FBW-20': 'inPlace',
  'FBW-21': 'event', 'FBW-11': 'pick', 'FBW-25': 'onePer', 'FBW-4': 'activate', 'FBW-13': 'remove', 'FBW-12': 'createChild',
  'FBW-23': 'createCopy', 'FBW-14': 'modifyTimer', 'FBW-24': 'modifyTags', 'FBW-15': 'read', 'FBW-17': 'to',
};
const VERB_OF: Record<string, string> = {
  'FBW-1': 'add', 'FBW-2': 'boost', 'FBW-3': 'change', 'FBW-4': 'activate', 'FBW-5': 'modify',
  'FBW-13': 'change', 'FBW-12': 'change', 'FBW-23': 'change', 'FBW-14': 'modify', 'FBW-24': 'modify',
};
const GROUPS: [string, string, string[]][] = [
  ['When it fires', 'var(--when)', ['WHEN', 'CONDITION']],
  ['Where it looks, and at what', 'var(--select)', ['REACH', 'KIND', 'FILTER', 'SELECT']],
  ['What it does', 'var(--change)', ['DO']],
  ['How much, and to what', 'var(--add)', ['AMOUNT', 'TO']],
];
const KIND_OF_TREE: Record<string, [string, string]> = {
  broadleaf: ['Broadleaf', 'Points, a fixed number.'], conifer: ['Conifer', 'Points from age.'],
  flowering: ['Flowering', 'Birth and death.'], pioneer: ['Pioneer', 'Helps others.'],
};
// Plain words under each tree. No numbers here: the tiles carry them.
const NOTE: Record<string, string> = {
  Oak: 'Scores for each pioneer beside it.',
  Hawthorn: 'Woken by another tree, it scores for each flowering tree beside it.',
  Maple: 'Scores once for each group beside it, so a mixed neighbourhood pays most.',
  Yew: 'Scores from the age of every tree in two straight lines each way. Old neighbours pay more.',
  Sequoia: 'Scores from its own age. It needs nobody.',
  Cypress: 'When a birth happens beside it, scores from the age of its neighbours.',
  Linden: 'Breeds with its oldest neighbour, ready or not. The child goes to the seed store.',
  Rowan: 'When a tree dies beside it, clears the dead tree and scores.',
  'Strangler Fig': 'Holds the oldest broadleaf or conifer beside it: takes years of that tree’s life and scores from its age. A tree with no year left dies at once.',
  Birch: 'Raises the multiplier of every tree beside it.',
  Aspen: 'When a tree is planted beside it, wakes every tree joined to it by touching trees.',
  Walnut: 'Wakes its neighbours every year. Each one that acts pays a year of its life for it.',
  Alder: 'Adds soil under each neighbouring tree. Soil raises the multiplier of a tree standing on it.',
  Elder: 'When a dead tree is cleared beside it, wakes its neighbours.',
};
const WORLD_NOTE: Record<string, string> = {
  W3: 'Older sets only.', W4: 'Older sets only.', W7: 'In today’s set the life cost is law L19: a tenth of each parent’s life.', W14: 'Today’s set only.',
};
const LAW_NOTE: Record<string, string> = { L5: 'today: once per chain', L10: 'older sets only, today L17', L15: 'older sets only, today L17', L20: 'switched off' };

const esc = (t: string) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const num = (n: number) => (n < 0 ? '−' + Math.abs(n) : String(n));
const round = (n: number) => Math.round(n * 10) / 10;
const readTxt = (a: any): string => {
  if (Array.isArray(a)) return a.join(' + ');
  if (a && typeof a === 'object') {
    const v = String(a.read).replace(/^(self|target|cell)\./, '');
    return `read ${v}${a.times !== undefined ? ' × ' + (typeof a.times === 'number' ? num(a.times) : a.times) : ''}${a.plus !== undefined ? ' ' + (a.plus < 0 ? '−' : '+') + Math.abs(a.plus) : ''}`;
  }
  return num(a);
};
const condTxt = (g: any) => `${g.of === 'self' ? '' : g.of + ' '}${g.counter} ${g.not ? 'not ' : ''}reaches ${readTxt(g.reaches)}`;
const partTxt = (p: any) => (p.range === 0 || p.range === 'all' ? `range ${p.range}` : `range ${p.range} ${p.shape ?? 'square'}`);
// One tile per range part (L13: parts add up), one tile for other reaches.
const reachTxts = (r: any): string[] => (r.roots ? ['roots'] : r.event ? ['event'] : r.in ? ['in ' + r.in.join(' or ')] : (r.parts ?? [r]).map(partTxt));
const stepVerb = (d: any) => (d.verb === 'change' ? d.op : d.verb === 'modify' ? `modify ${d.what}` : d.verb);
const stepTxt = (d: any) => `${stepVerb(d)}${d.amount !== undefined ? ' ' + readTxt(d.amount) : ''}${d.to ? ' to ' + d.to : ''}${d.condition ? ' if ' + d.condition.map(condTxt).join(', ') : ''}`;

const tile = (text: string, c: string, cls = '') => `<li${cls ? ` class="${cls}"` : ''} style="--c:${c}">${esc(text)}</li>`;
const empty = (text: string) => tile(text, 'transparent', 'empty');

export function sentenceTiles(s: any): string {
  const t: string[] = [tile(s.actor, 'var(--actor)')];
  t.push(tile('every' in s.when ? `every ${s.when.every}` : s.when.always ? 'always' : `on ${s.when.on}`, 'var(--when)'));
  for (const g of s.condition ?? []) t.push(tile(condTxt(g), 'var(--when)'));
  for (const x of reachTxts(s.reach)) t.push(tile(x, 'var(--select)'));
  if (s.kind) t.push(tile(s.kind, 'var(--select)'));
  if (s.filter) t.push(tile('tags ' + s.filter.tags.join(', '), 'var(--select)'));
  if (s.select) t.push(tile(s.select.onePer ? `one per ${s.select.onePer}` : `pick ${s.select.pick} by ${s.select.by}`, 'var(--select)'));
  if (s.then) {
    t.push(tile('then', 'transparent', 'then'));
    for (const x of reachTxts(s.then.reach)) t.push(tile(x, 'var(--select)'));
    if (s.then.kind) t.push(tile(s.then.kind, 'var(--select)'));
    if (s.then.filter) t.push(tile('tags ' + s.then.filter.tags.join(', '), 'var(--select)'));
  }
  if (!s.do.length) t.push(empty('no step: the year ends'));
  for (const d of s.do) t.push(tile(stepTxt(d), `var(--${d.verb})`));
  return `<ul class="sent" aria-label="${esc(t.map((x) => x.replace(/<[^>]+>/g, '')).join(', '))}">${t.join('')}</ul>`;
}

const figure = (key: string, label: string) =>
  `<figure class="mc" data-scene="word-${key}" data-label="${esc(label)}"><div class="mc-canvas"></div>` +
  `<div class="mc-bar"><button type="button" data-play>Play</button><input type="range" min="0" value="0" data-scrub aria-label="Scrub ${esc(label)}"></div></figure>`;

// First sentence that uses the word, shown under its definition.
const step = (f: (d: any) => boolean) => (s: any) => s.do.some(f);
const USES: Record<string, (s: any) => boolean> = {
  'FBW-6': (s) => 'every' in s.when, 'FBW-7': (s) => s.when.always, 'FBW-18': (s) => 'on' in s.when,
  'FBW-19': (s) => !!s.condition, 'FBW-8': (s) => 'range' in s.reach || 'parts' in s.reach, 'FBW-9': (s) => s.reach.roots,
  'FBW-20': (s) => !!s.reach.in, 'FBW-21': (s) => s.reach.event, 'FBW-22': (s) => !!s.kind,
  'FBW-10': (s) => !!s.filter, 'FBW-11': (s) => !!s.select?.pick, 'FBW-25': (s) => !!s.select?.onePer,
  'FBW-1': step((d) => d.verb === 'add'), 'FBW-2': step((d) => d.verb === 'boost'), 'FBW-3': step((d) => d.verb === 'change'),
  'FBW-13': step((d) => d.op === 'remove'), 'FBW-12': step((d) => d.op === 'create child'), 'FBW-23': step((d) => d.op === 'create copy'),
  'FBW-4': step((d) => d.verb === 'activate'), 'FBW-5': step((d) => d.verb === 'modify'), 'FBW-14': step((d) => d.what === 'timer'),
  'FBW-24': step((d) => d.what === 'tags'), 'FBW-15': step((d) => d.amount && typeof d.amount === 'object' && 'read' in d.amount),
  'FBW-17': step((d) => !!d.to),
};

function colourOf(w: any): string {
  if (VERB_OF[w.id]) return `var(--${VERB_OF[w.id]})`;
  return GROUPS.find(([, , slots]) => slots.includes(w.slot))![1];
}

const sentenceOf = (g: any) => genomeToSentences(g)[0];
const row = (who: string, sub: string, s: any, note = '', dot = '', mark = '') =>
  `<li><div class="who">${dot}${esc(who)}${mark ? `<span class="mark">${mark}</span>` : ''}<small>${esc(sub)}</small></div><div>${sentenceTiles(s)}${note ? `<p class="note">${esc(note)}</p>` : ''}</div></li>`;

// New or changed against the eleven trees this page showed before.
const BEFORE = new Map<string, string>(REACTION_PRESETS.map((g: any) => [g.name, JSON.stringify(genomeToSentences(g))]));
const markOf = (g: any) => (!BEFORE.has(g.name) ? 'new' : BEFORE.get(g.name) !== JSON.stringify(genomeToSentences(g)) ? 'changed' : '');
const treeRow = (name: string) => {
  const g = TREES[name];
  return row(name, `lives ${g.lifespan} years, breeds past age ${g.breedAge}`, sentenceOf(g), NOTE[name] ?? '',
    `<span class="dot" style="--c:var(--${g.tags[0]})"></span>`, markOf(g));
};

// The same board twice: the new Oak beside the Aspen, and in a far corner. Numbers come from the simulator.
const AT = [2, 1], FAR = [5, 3];
const WHAT: Record<string, string> = {
  Aspen: 'hears the planting and wakes every joined tree', 'Strangler Fig': 'takes the old Oak’s last 2 years',
  Linden: 'breeds with the Maple', Rowan: 'hears the death and clears the dead tree', Cypress: 'hears the birth',
};
function renderCell(set: (id: string, html: string) => void) {
  const run = chain(AT), lost = chain(FAR);
  const points = (a: any) => round(a.base * a.own);
  const short = (name: string) => (name === 'Strangler Fig' ? 'Fig' : name);
  const cells: string[] = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
    const t = run.board.find((t: any) => t.x === x && t.y === y);
    const spot = x === AT[0] && y === AT[1] ? 'B' : x === FAR[0] && y === FAR[1] ? 'W' : '';
    cells.push(t ? `<div class="t" style="--c:var(--${TREES[t.name].tags[0]})">${t.age >= 10 ? 'old ' : ''}${short(t.name)}</div>`
      : spot ? `<div class="p">${spot}</div>` : '<div></div>');
  }
  const label = (a: any) => (a.x === AT[0] && a.y === AT[1] ? 'The new Oak' : a.name === 'Oak' ? 'The old Oak' : a.name);
  const waves = [...new Set<number>(run.acts.map((a: any) => a.wave))];
  const rows = waves.map((w) => {
    const acts = run.acts.filter((a: any) => a.wave === w);
    const text = acts.map((a: any) => `<b>${label(a)}</b> ${WHAT[a.name] ?? 'answers'}${points(a) ? `, +${points(a)}` : ''}`).join('<br>');
    return `<tr><td>${w}</td><td>${text}</td><td class="n">${round(acts.reduce((n: number, a: any) => n + points(a), 0))}</td></tr>`;
  });
  const by = (name: string) => run.acts.find((a: any) => a.name === name);
  const fig = by('Strangler Fig'), rowan = by('Rowan'), aspen = by('Aspen');
  rows.push(`<tr><td>Back</td><td>Points flow back. A tree multiplies what the trees it woke earned. The Fig stands by a Birch, so the Rowan’s ${points(rowan)} comes back × ${fig.own}. The Aspen stands by the same Birch: all it woke, ${round(run.vitality / aspen.own)}, × ${aspen.own}.</td><td class="n"><b>${run.vitality}</b></td></tr>`);
  set('cell-grid', cells.join(''));
  set('cell-rows', rows.join(''));
  set('cell-lost', String(lost.vitality));
  set('cell-worth', String(run.vitality));
  set('cell-worth-rail', String(run.vitality));
}

export function renderVocab(): void {
  const trees = GROUPS_OF.flatMap(([, names]: [string, string[]]) => names.map((n) => ({ ...sentenceOf(TREES[n]), label: n })));
  const named = (n: string) => trees.find((t: any) => t.label === n);
  const set = (id: string, html: string) => { document.getElementById(id)!.innerHTML = html; };

  document.getElementById('hero-sentence')!.outerHTML = sentenceTiles(named('Oak')).replace('<ul class="sent"', '<ul class="sent" id="hero-sentence"');
  set('tree-list', GROUPS_OF.map(([g, names]: [string, string[]]) =>
    `<li class="group" style="--c:var(--${g})"><h3>${KIND_OF_TREE[g][0]}</h3><p>${KIND_OF_TREE[g][1]}</p></li>` + names.map(treeRow).join('')).join(''));
  set('shape-examples', row('A tree', 'Oak', named('Oak')) + row('The world', 'W2, old age', WORLD_SENTENCES[1]) + row('The player', 'P1, plant', PLAYER_SENTENCES[0]));

  // What today's set says, and what only older sets still say.
  const OLDER = ['W3', 'W4'];
  const world = WORLD_SENTENCES.map((s: any) => ({ ...s, label: s.id }));
  const today = [...trees, ...world.filter((s: any) => !OLDER.includes(s.id)), ...PLAYER_SENTENCES.map((s: any) => ({ ...s, label: s.name }))];
  const willow = REACTION_PRESETS.find((g: any) => g.name === 'Willow');
  const older = [...world.filter((s: any) => OLDER.includes(s.id)), { ...sentenceOf(willow), label: 'Willow' }];

  set('vocab-entries', GROUPS.map(([title, c, slots]) => {
    const words = WORDS.filter((w: any) => slots.includes(w.slot));
    return `<div class="slotgroup" style="--c:${c}"><h3>${esc(title)}</h3>` + words.map((w: any) => {
      const key = ANIMATED[w.id];
      const used = w.id === 'FBW-8' ? named('Yew') : today.find(USES[w.id]); // the Yew shows a shape
      const ex = used ?? older.find(USES[w.id]);
      const mark = !used ? '<span class="off">not in today’s set</span>' : w.id === 'FBW-25' ? '<span class="new">new</span>' : '';
      return `<article class="entry${key ? '' : ' still'}" style="--c:${colourOf(w)}"><div><h4>${esc(w.word)}${mark}</h4>` +
        `<p>${esc(w.meaning)}</p>${ex ? `<div class="ex">Used by ${esc(ex.label)}${used ? '' : ', an older set'}:</div>${sentenceTiles(ex)}` : ''}</div>` +
        `${key ? figure(key, `${w.word}: ${w.meaning}`) : ''}</article>`;
    }).join('') + '</div>';
  }).join(''));

  const meta = (s: any) => s.replaces ? `Was hidden code: ${s.replaces}` : '';
  set('world-list', WORLD_SENTENCES.map((s: any) => row(s.id, '', s, [WORLD_NOTE[s.id], meta(s)].filter(Boolean).join(' '))).join(''));
  set('player-list', PLAYER_SENTENCES.map((s: any) => row(s.name, s.id, s, meta(s))).join(''));
  set('law-list', LAWS.map((l: any) => `<li><b>${l.id}.</b> ${esc(l.text)}${LAW_NOTE[l.id] ? ` <span class="note">${LAW_NOTE[l.id]}</span>` : ''}</li>`).join(''));
  set('law-count', String(LAWS.length));
  renderCell(set);
}
