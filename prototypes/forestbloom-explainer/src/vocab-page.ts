// Renders the language sections from the simulator's vocab.js: one source of truth for words and sentences.
// Every sentence on the page is drawn the same way: a row of tiles, coloured by slot; DO tiles take their verb colour.
// @ts-ignore plain JS module from the simulator
import { WORDS, WORLD_SENTENCES, PLAYER_SENTENCES, LAWS, genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
// @ts-ignore plain JS module from the simulator
import { REACTION_PRESETS } from '../../forestbloom-sim/src/presets.js';

// Words whose meaning is movement: id -> scene key in scenes/words.tsx.
const ANIMATED: Record<string, string> = {
  'FBW-6': 'every', 'FBW-18': 'on', 'FBW-19': 'reaches', 'FBW-8': 'range', 'FBW-9': 'roots', 'FBW-20': 'inPlace',
  'FBW-21': 'event', 'FBW-11': 'pick', 'FBW-4': 'activate', 'FBW-13': 'remove', 'FBW-12': 'createChild',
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
const TAG_OF: Record<string, string> = {};
for (const g of REACTION_PRESETS) TAG_OF[g.name] = g.tags[0];
const BLURB: Record<string, string> = {
  Oak: 'feeder', Birch: 'multiplier', Aspen: 'starter', Linden: 'pollinator', Rowan: 'relay', Willow: 'shaper',
  'Strangler Fig': 'predator', Yew: 'slow giant', Alder: 'soil maker', Elder: 'bridge', Hawthorn: 'amplifier',
};

const esc = (t: string) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const num = (n: number) => (n < 0 ? '−' + Math.abs(n) : String(n));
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
  if (!s.do.length) t.push(empty('no step: the season ends'));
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
  'FBW-19': (s) => !!s.condition, 'FBW-8': (s) => 'range' in s.reach, 'FBW-9': (s) => s.reach.roots,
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

// No preset uses shapes yet (presets stay square), so the range entry shows a bred-style example.
const SHAPED_EXAMPLE = { label: 'a shaped Oak (example, not a preset)', actor: 'tree', when: { every: 2 },
  reach: { parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }, kind: 'trees', filter: { tags: ['broadleaf'] }, do: [{ verb: 'add', amount: 10 }] };

const row = (who: string, sub: string, s: any, note = '', dot = '') =>
  `<li><div class="who">${dot}${esc(who)}<small>${esc(sub)}</small></div><div>${sentenceTiles(s)}${note ? `<p class="note">${esc(note)}</p>` : ''}</div></li>`;

export function renderVocab(): void {
  const trees = REACTION_PRESETS.map((g: any) => ({ ...genomeToSentences(g)[0], label: g.name }));
  const all = [...trees, ...WORLD_SENTENCES.map((s: any) => ({ ...s, label: s.id })), ...PLAYER_SENTENCES.map((s: any) => ({ ...s, label: s.name }))];
  const set = (id: string, html: string) => { document.getElementById(id)!.innerHTML = html; };

  document.getElementById('hero-sentence')!.outerHTML = sentenceTiles(trees[0]).replace('<ul class="sent"', '<ul class="sent" id="hero-sentence"');
  set('tree-list', trees.map((s: any) => row(s.label, BLURB[s.label] ?? '', s, '', `<span class="dot" style="--c:var(--${TAG_OF[s.label]})"></span>`)).join(''));
  set('shape-examples', row('A tree', 'Oak', trees[0]) + row('The world', 'W2, old age', WORLD_SENTENCES[1]) + row('The player', 'P1, plant', PLAYER_SENTENCES[0]));

  set('vocab-entries', GROUPS.map(([title, c, slots]) => {
    const words = WORDS.filter((w: any) => slots.includes(w.slot));
    return `<div class="slotgroup" style="--c:${c}"><h3>${esc(title)}</h3>` + words.map((w: any) => {
      const key = ANIMATED[w.id];
      const ex = w.id === 'FBW-8' ? SHAPED_EXAMPLE : all.find(USES[w.id]);
      const status = w.status === 'new' ? '<span class="new">new</span>' : `<span>${w.status}</span>`;
      return `<article class="entry${key ? '' : ' still'}" style="--c:${colourOf(w)}"><div><h4>${esc(w.word)}${status}</h4>` +
        `<p>${esc(w.meaning)}</p>${ex ? `<div class="ex">Used by ${esc(ex.label)}:</div>${sentenceTiles(ex)}` : ''}</div>` +
        `${key ? figure(key, `${w.word}: ${w.meaning}`) : ''}</article>`;
    }).join('') + '</div>';
  }).join(''));

  const meta = (s: any) => s.replaces ? `Was hidden code: ${s.replaces}` : '';
  set('world-list', WORLD_SENTENCES.map((s: any) => row(s.id, '', s, meta(s))).join(''));
  set('player-list', PLAYER_SENTENCES.map((s: any) => row(s.name, s.id, s, meta(s))).join(''));
  set('law-list', LAWS.map((l: any) => `<li><b>${l.id}.</b> ${esc(l.text)}</li>`).join(''));
}
