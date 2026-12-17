// Renders the vocabulary sections from the simulator's vocab.js: one source of truth for word text.
// @ts-ignore plain JS module from the simulator
import { WORDS, WORLD_SENTENCES, PLAYER_SENTENCES, LAWS, genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
// @ts-ignore plain JS module from the simulator
import { REACTION_PRESETS } from '../../forestbloom-sim/src/presets.js';

// Words whose meaning is movement: id -> scene key in scenes/words.tsx.
export const ANIMATED: Record<string, string> = {
  'FBW-6': 'every', 'FBW-18': 'on', 'FBW-19': 'reaches', 'FBW-8': 'range', 'FBW-9': 'roots', 'FBW-20': 'inPlace',
  'FBW-21': 'event', 'FBW-11': 'pick', 'FBW-4': 'activate', 'FBW-13': 'remove', 'FBW-12': 'createChild',
  'FBW-23': 'createCopy', 'FBW-14': 'modifyTimer', 'FBW-24': 'modifyTags', 'FBW-15': 'read', 'FBW-17': 'to',
};
const SETTING_OF: Record<string, string> = { 'FBW-13': 'change', 'FBW-12': 'change', 'FBW-23': 'change', 'FBW-14': 'modify', 'FBW-24': 'modify' };
const VERB_OF: Record<string, string> = { 'FBW-1': 'add', 'FBW-2': 'boost', 'FBW-3': 'change', 'FBW-4': 'activate', 'FBW-5': 'modify' };

function colourOf(w: any): string {
  if (w.slot === 'WHEN' || w.slot === 'CONDITION') return 'var(--when)';
  if (['REACH', 'KIND', 'FILTER', 'SELECT'].includes(w.slot)) return 'var(--select)';
  if (w.slot === 'AMOUNT' || w.slot === 'TO') return 'var(--add)';
  return `var(--${VERB_OF[w.id] ?? SETTING_OF[w.id]})`;
}

const readTxt = (a: any) => (a && typeof a === 'object' && !Array.isArray(a)
  ? `read ${a.read}${a.times !== undefined ? ' × ' + a.times : ''}${a.plus !== undefined ? ' ' + (a.plus < 0 ? '−' : '+') + Math.abs(a.plus) : ''}`
  : Array.isArray(a) ? a.join(' + ') : String(a));
const condTxt = (c: any[]) => c.map((g) => `${g.of} ${g.not ? 'not ' : ''}reaches ${g.counter} ${readTxt(g.reaches)}`).join(' and ');
const reachTxt = (r: any) => (r.roots ? 'roots' : r.event ? 'event' : r.in ? 'in ' + r.in.join(' or ') : `range ${r.range}`);
function stepTxt(d: any): string {
  const head = d.verb === 'change' ? d.op : d.verb === 'modify' ? `modify ${d.what}` : d.verb;
  const amt = d.amount !== undefined ? ' ' + readTxt(d.amount) : '';
  const to = d.to ? ` to ${d.to}` : '';
  const cond = d.condition ? ` if ${condTxt(d.condition)}` : '';
  return head + amt + to + cond;
}
export function sentenceText(s: any): string {
  const when = 'every' in s.when ? `every ${s.when.every}` : s.when.always ? 'always' : `on ${s.when.on}`;
  const parts = [s.actor, when, s.condition ? condTxt(s.condition) : '—', reachTxt(s.reach), s.kind ?? '—',
    s.filter ? 'tags ' + s.filter.tags.join(', ') : '—', s.select ? `pick ${s.select.pick} by ${s.select.by}` : 'all'];
  if (s.then) parts.push(`then ${reachTxt(s.then.reach)}, ${s.then.kind ?? '—'}${s.then.filter ? ', tags ' + s.then.filter.tags.join(', ') : ''}`);
  return parts.join(', ') + ', ' + (s.do.length ? s.do.map(stepTxt).join('; ') : 'no step');
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ICON: Record<string, string> = { tree: '🌳', world: '🌍', player: '✋' };
const figure = (key: string, label: string) =>
  `<figure class="mc" data-scene="word-${key}" data-label="${esc(label)}"><div class="mc-canvas"></div>` +
  `<div class="mc-bar"><button type="button" data-play>Play</button><input type="range" min="0" value="0" data-scrub aria-label="Scrub ${esc(label)}"></div></figure>`;

// First sentence in the set that uses the word, for the card example.
function exampleFor(id: string, all: any[]): string {
  const uses: Record<string, (s: any) => boolean> = {
    'FBW-6': (s) => 'every' in s.when, 'FBW-7': (s) => s.when.always, 'FBW-18': (s) => 'on' in s.when,
    'FBW-19': (s) => !!s.condition, 'FBW-8': (s) => 'range' in s.reach, 'FBW-9': (s) => s.reach.roots,
    'FBW-20': (s) => !!s.reach.in, 'FBW-21': (s) => s.reach.event, 'FBW-22': (s) => !!s.kind,
    'FBW-10': (s) => !!s.filter, 'FBW-11': (s) => !!s.select,
  };
  const step = (f: (d: any) => boolean) => (s: any) => s.do.some(f);
  Object.assign(uses, {
    'FBW-1': step((d) => d.verb === 'add'), 'FBW-2': step((d) => d.verb === 'boost'), 'FBW-3': step((d) => d.verb === 'change'),
    'FBW-13': step((d) => d.op === 'remove'), 'FBW-12': step((d) => d.op === 'create child'), 'FBW-23': step((d) => d.op === 'create copy'),
    'FBW-4': step((d) => d.verb === 'activate'), 'FBW-5': step((d) => d.verb === 'modify'), 'FBW-14': step((d) => d.what === 'timer'),
    'FBW-24': step((d) => d.what === 'tags'), 'FBW-15': step((d) => d.amount && typeof d.amount === 'object' && 'read' in d.amount),
    'FBW-17': step((d) => !!d.to),
  });
  const s = all.find(uses[id]);
  return s ? `${s.label}: ${sentenceText(s)}` : '';
}

export function renderVocab(): void {
  const trees = REACTION_PRESETS.map((g: any) => ({ ...genomeToSentences(g)[0], label: g.name }));
  const all = [...trees, ...WORLD_SENTENCES.map((s: any) => ({ ...s, label: s.id })), ...PLAYER_SENTENCES.map((s: any) => ({ ...s, label: `${s.id} ${s.name}` }))];

  const sc = (label: string, s: any) => `<div class="scard"><span class="actor" aria-hidden="true">${ICON[s.actor]}</span><b>${esc(label)}</b><code>${esc(sentenceText(s))}</code>${s.replaces ? `<div class="muted" style="font-size:.85rem">replaces: ${esc(s.replaces)}</div>` : ''}</div>`;
  const ex = document.getElementById('shape-examples')!;
  ex.innerHTML = sc('Tree: Oak', trees[0]) + sc('World: W2 old age', WORLD_SENTENCES[1]) + sc('Player: P1 plant', PLAYER_SENTENCES[0]);

  document.getElementById('vocab-cards')!.innerHTML = WORDS.map((w: any) => {
    const key = ANIMATED[w.id];
    return `<article class="vcard${key ? ' anim' : ''}" style="--c:${colourOf(w)}"><div class="slot">${w.slot} · ${w.id}</div>` +
      `<h3>${esc(w.word)}<span class="badge${w.status === 'new' ? ' new' : ''}">${w.status}</span></h3>` +
      `<p>${esc(w.meaning)}</p><div class="ex">${esc(exampleFor(w.id, all))}</div>${key ? figure(key, `${w.word}: ${w.meaning}`) : ''}</article>`;
  }).join('');

  document.getElementById('world-cards')!.innerHTML = WORLD_SENTENCES.map((s: any) => sc(s.id, s)).join('');
  document.getElementById('player-cards')!.innerHTML = PLAYER_SENTENCES.map((s: any) => sc(`${s.id} ${s.name}`, s)).join('');
  document.getElementById('law-list')!.innerHTML = LAWS.map((l: any) => `<li><b>${l.id}</b> ${esc(l.text)}</li>`).join('');
}
