// Combo lab page: a live forest on the simulator's engine, with every reaction shown as two totals.
import { bestCell, botMove, cellAt, clone, exampleBoard, Fire, free, grownBoard, newBoard, plant, Script, season, setUp, singleBoard, SIZE, snap } from './engine';
import { colourOf, View } from './view';
import { Juice, JUICE_NAMES } from './juice';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });
const CARDS: Record<string, string> = {
  Aspen: 'When a tree is planted beside its network: wakes the whole network.',
  Oak: 'Every 2 seasons, or when woken: 10 points per broadleaf beside it.',
  Birch: 'Never fires. Gives +0.5 boost each time a tree beside it fires.',
  Willow: 'Never fires. Makes timers beside it 1 season faster.',
  'Strangler Fig': 'Every 2 seasons, or when woken: kills a broadleaf beside it for 10 points per season of its age.',
  Rowan: 'When a tree dies beside it: clears snags, 20 points each.',
  Elder: 'When a snag is cleared beside it: wakes its neighbours.',
  Hawthorn: 'Only when woken: 5 points per tree beside it.',
  Yew: 'Every season from age 4, or when woken: 15 points per tree in a cross, 2 cells far.',
  Alder: 'Every 2 seasons, or when woken: adds 1 soil under each tree beside it.',
  Linden: 'Every 2 seasons, or when woken: breeds a seed with its oldest neighbour.',
};
const SCENES: Record<string, { make: () => any; tree: string; hint?: { x: number; y: number }; say: string }> = {
  example: { make: exampleBoard, tree: 'Willow', hint: { x: 0, y: 5 }, say: 'Plant the Willow on the yellow cell, beside Aspen.' },
  single: { make: singleBoard, tree: 'Oak', say: 'Press End season. Oak’s timer fires alone: same rule, no combo.' },
  grown: { make: grownBoard, tree: 'Birch', say: 'A farmer bot grew this for 32 seasons. Plant beside the big group, or find the best cell.' },
  empty: { make: () => newBoard(Math.floor(Math.random() * 1e6)), tree: 'Oak', say: 'Build your own forest, or press Run and watch the farmer bot.' },
};

const boardEl = $('board'), view = new View($<HTMLCanvasElement>('fx'), $('stage'), boardEl);
let state: any, forest = 0, picked = 'Willow', tool = 'plant', current = 'example';
let auto = false, busy = false, stepping = false, run = 0, loopId = 0;
let history: { state: any; forest: number }[] = [];
let chain: Promise<void> = Promise.resolve();
// Absorb juice picker: the style of the give-back trip in phase 2. Remembered between visits.
let juice: Juice = (localStorage.getItem('fb-juice') as Juice) in JUICE_NAMES ? localStorage.getItem('fb-juice') as Juice : 'slingshot';
let last: Script | null = null;
{
  const sel = $<HTMLSelectElement>('juice');
  for (const [k, label] of Object.entries(JUICE_NAMES)) sel.append(new Option(label, k, false, k === juice));
  sel.addEventListener('change', () => { juice = sel.value as Juice; localStorage.setItem('fb-juice', juice); });
  // Replay the last move with the chosen style. The board steps back to where the move started.
  $('replay').addEventListener('click', () => {
    if (!last || busy) return;
    const s = last; forest -= s.d;
    view.show(s.stages[0]?.from ?? snap(state));
    chain = chain.then(() => show(s));
  });
}

// --- Cells: real buttons laid over the board, so mouse, touch and keyboard all work.
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.x = String(x); b.dataset.y = String(y);
  b.addEventListener('click', () => act(x, y));
  const look = () => { view.hover = { x, y }; inspect(x, y); };
  const off = () => { view.hover = null; };
  b.addEventListener('pointerenter', look); b.addEventListener('focus', look);
  b.addEventListener('pointerleave', off); b.addEventListener('blur', off);
  boardEl.append(b);
}
const describe = (x: number, y: number) => {
  const c = snap(state).find((k) => k.x === x && k.y === y)!, soil = `${c.soil} soil gives +${n(c.soil / 4)} boost.`;
  return c.tree ? `${c.tree.name}, age ${c.tree.age} of ${c.tree.life}. ${soil}` : c.snag ? `${c.snag === 'blight' ? 'Blighted snag' : 'Snag'}. ${soil}` : `Empty cell. ${soil}`;
};
const inspect = (x: number, y: number) => { $('inspect').textContent = describe(x, y); };
const labels = () => { for (const b of boardEl.children as any) b.setAttribute('aria-label', `Column ${+b.dataset.x + 1}, row ${+b.dataset.y + 1}. ${describe(+b.dataset.x, +b.dataset.y)}`); };

// --- Totals and ledger
function totals(points: number, mult: number, vitality: number, bump?: 'points' | 'mult' | 'vitality') {
  $('points').textContent = n(points); $('mult').textContent = n(mult); $('vitality').textContent = n(vitality);
  if (bump && !view.reduced) $(bump).animate([{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
const say = (t: string) => { $('now').textContent = t; };
const clearLedger = () => { $('rows').replaceChildren(); $('ledger').hidden = true; $('sum').textContent = ''; };
function status() {
  $('forest').textContent = n(forest); $('seasonNo').textContent = String(state.season + 1);
  $('trees').textContent = String(state.trees.length); $('seeds').textContent = String(state.store.length);
  $<HTMLButtonElement>('undo').disabled = !history.length;
}
const WHY: Record<string, string> = { 'neighbor planted': 'a tree was planted', death: 'heard a death', remove: 'heard a clearing', timer: 'its timer ran out' };
function row(f: Fire, s: Script) {
  const tr = document.createElement('tr');
  const why = f.event === 'activate' ? `woken by ${s.fires[f.parent].name}` : WHY[f.event] ?? f.event;
  const boost = [f.soilBoost ? `soil ${f.soil} ÷ 4` : '', f.birch ? `Birch ${n(f.birch)}` : ''].filter(Boolean).join(' + ');
  const cell = (cls: string, big: string, small: string) => {
    const td = document.createElement('td'); td.className = cls; td.append(big);
    if (small) { const e = document.createElement('small'); e.textContent = small; td.append(e); }
    tr.append(td);
  };
  cell('n', String(f.step), '');
  cell('', f.name, `${why}, ${f.does}`);
  cell('n pts', f.points ? `+${n(f.points)}` : '0', f.pointsText);
  cell('n bst', `×${n(f.mult * f.m)}`, [boost, f.m > 1 ? `× ${f.m} wakers` : ''].filter(Boolean).join(', '));
  cell('n', n(f.value), `(${n(f.points)} + ${n(f.absorbed)}) × ${n(f.mult * f.m)}${s.reactions.length > 1 ? ` · ${s.reactions[f.reaction].cause}` : ''}`);
  tr.addEventListener('pointerenter', () => { view.hover = { x: f.x, y: f.y }; });
  tr.addEventListener('pointerleave', () => { view.hover = null; });
  $('rows').append(tr);
}

// --- Play one recorded reaction on the live board. A newer load or undo makes this one stale.
async function show(s: Script) {
  last = s;
  const mine = ++run, stale = () => mine !== run;
  busy = true; view.hint = null;
  clearLedger(); $('ledger').hidden = !s.fires.length; view.tags.clear();
  totals(0, 1, 0); $('title').textContent = s.title;
  const gap = Math.min(1.5, Math.max(0.12, 10 / Math.max(1, s.fires.length))); // waves play at once
  // Phase 1, going out: each woken tree shows its multiplier; nothing scores yet.
  for (const st of s.stages) {
    if (st.note) {
      say(st.note === 'plant' ? s.title : st.note);
      await view.morph(st.to); await view.wait(0.35);
      if (stale()) return;
      continue;
    }
    // A wave: every tree in it fires at the same time (SF-5).
    if (stepping) { view.paused = true; stepping = false; syncPlay(); await view.wait(0.001); if (stale()) return; }
    const fs = st.fires.map((i) => s.fires[i]), step = fs[0]?.step ?? 0;
    say(`Wave ${step} goes out: ${fs.map((f) => `${f.name}${f.m > 1 ? ` (woken by ${f.m})` : ''}`).join(', ')}.`);
    const links: Promise<void>[] = [];
    for (const f of fs) {
      const from = f.wakers.length ? f.wakers.map((w) => s.fires[w]) : s.origin && step === 1 ? [s.origin] : [];
      for (const p of from) if (p.x !== f.x || p.y !== f.y) links.push(view.link(p, f, f.event === 'activate' ? 'activate' : 'change'));
    }
    await Promise.all(links);
    if (stale()) return;
    for (const f of fs) {
      view.glow(f.x, f.y);
      for (const t of f.targets) view.ring(t.x, t.y, f.points ? 'add' : 'activate');
      view.tags.set(`${f.x},${f.y}`, { text: `×${n(f.mult * f.m)}`, verb: 'boost' });
      row(f, s);
    }
    const top = fs.reduce((a, f) => Math.max(a, f.mult * f.m), 1);
    totals(0, top, 0, 'mult');
    await view.wait(Math.max(0.9, gap));
    if (stale()) return;
    await view.morph(st.to);
    if (stale()) return;
  }
  // Phase 2, coming back: the last wave scores first; each tree gives its value back to the trees that woke it.
  let got = 0;
  for (const st of [...s.stages].reverse()) {
    if (st.note || !st.fires.length) continue;
    // A wave gives back at once: every tree in it sends its value to its wakers together.
    if (stepping) { view.paused = true; stepping = false; syncPlay(); await view.wait(0.001); if (stale()) return; }
    const fs = st.fires.map((i) => s.fires[i]);
    say(`Wave ${fs[0].step} comes back: ${fs.map((f) => `${f.name} ${n(f.value)}${f.wakers.length > 1 ? ` split ${f.wakers.length} ways` : ''}`).join(', ')}.`);
    const moves: Promise<void>[] = [];
    let wave = 0;
    for (const f of fs) {
      view.glow(f.x, f.y);
      view.tags.set(`${f.x},${f.y}`, { text: n(f.value), verb: 'add' });
      if (f.wakers.length) for (const p of f.wakers.map((w) => s.fires[w])) { if (p.x !== f.x || p.y !== f.y) moves.push(view.absorb(juice, f, p, n(f.value / f.wakers.length))); }
      else { wave += f.value; moves.push(view.fly(f.x, f.y, `+${n(f.value)}`, 'add', $('vitality'), 1)); }
    }
    totals(fs.reduce((a, f) => a + f.points + f.absorbed, 0), fs.reduce((a, f) => Math.max(a, f.mult * f.m), 1), got, 'points');
    await Promise.all(moves);
    if (stale()) return;
    if (wave) { got += wave; totals(fs.reduce((a, f) => a + f.points + f.absorbed, 0), fs.reduce((a, f) => Math.max(a, f.mult * f.m), 1), got, 'vitality'); }
    await view.wait(Math.max(0.6, gap));
    if (stale()) return;
  }
  view.tags.clear();
  forest += s.d;
  $('vitality').textContent = n(s.d);
  if (s.reactions.length) $('sum').textContent = `${s.reactions.length > 1 ? `${s.reactions.length} separate reactions: ` : ''}D gives ${n(s.d)} Vitality. CS-1 would give ${n(s.vitality)}, today’s game ${n(s.today)}.`;
  say(s.fires.length ? `Done: ${s.fires.length} fire${s.fires.length === 1 ? '' : 's'} in ${s.steps} step${s.steps === 1 ? '' : 's'}.`
    : s.title === 'The season ends' ? 'Nothing fired this season.' : 'Nothing reacted. Plant beside an Aspen’s group to start a combo.');
  view.show(snap(state)); labels(); status();
  if (view.hover) inspect(view.hover.x, view.hover.y);
  busy = false; view.rush = false; stepping = false;
}

// Queue an action. One still playing is rushed to its end first, so the board never skips a state.
function perform(make: () => Script | null, keep = true) {
  if (busy) { view.rush = true; view.paused = false; syncPlay(); }
  chain = chain.then(async () => {
    view.rush = false;
    const before = { state: clone(state), forest }, s = make();
    if (!s) return;
    if (keep) history.push(before);
    if (history.length > 40) history.shift();
    await show(s);
  });
  return chain;
}
function act(x: number, y: number) {
  stopAuto();
  perform(() => {
    const c = cellAt(state, x, y);
    if (tool === 'plant') {
      if (free(state, x, y)) return plant(state, picked, x, y);
      say('That cell is taken. Pick an empty one.');
      return null;
    }
    history.push({ state: clone(state), forest });
    if (tool === 'set' && free(state, x, y)) setUp(state, picked, x, y, +$<HTMLInputElement>('age').value, c.soil);
    if (tool === 'soil') c.soil += 4;
    if (tool === 'clear') {
      if (c.tree) { c.tree.alive = false; state.trees = state.trees.filter((t: any) => t !== c.tree); }
      else if (!c.snag) c.soil = 0;
      c.tree = null; c.snag = null;
    }
    view.hint = null; view.morph(snap(state)); labels(); status(); inspect(x, y);
    return null;
  });
}

// --- Controls
function syncPlay() {
  $('run').textContent = auto ? 'Stop' : 'Run'; $('run').setAttribute('aria-pressed', String(auto));
  $('pause').textContent = view.paused ? 'Resume' : 'Pause'; $('pause').setAttribute('aria-pressed', String(view.paused));
}
function stopAuto() { auto = false; loopId++; syncPlay(); }
async function loop(id: number) {
  while (auto && id === loopId) {
    await perform(() => (id === loopId ? botMove(state) ?? season(state) : null), false);
    await view.wait(0.4);
  }
}
// Forget everything in flight, then draw the given board.
function reset(next: any, total: number, message: string) {
  stopAuto(); run++;
  busy = stepping = view.paused = view.rush = false; chain = Promise.resolve();
  state = next; forest = total; view.hint = null; view.show(snap(state));
  totals(0, 1, 0); clearLedger(); $('title').textContent = 'Your move'; say(message); labels(); status(); syncPlay();
}
$('run').addEventListener('click', () => {
  if (auto) { stopAuto(); return; }
  auto = true; view.paused = false; history.push({ state: clone(state), forest }); syncPlay(); loop(++loopId);
});
$('pause').addEventListener('click', () => { view.paused = !view.paused; stepping = false; syncPlay(); });
$('step').addEventListener('click', () => {
  if (!busy) { say('Nothing is playing. Plant a tree or end the season, then step through it.'); return; }
  view.paused = false; syncPlay(); setTimeout(() => { stepping = busy; }, 40);
});
$('season').addEventListener('click', () => { stopAuto(); perform(() => season(state)); });
$('undo').addEventListener('click', () => {
  const h = history.pop(); if (!h) return;
  reset(h.state, h.forest, 'Undone.');
  if (!history.length) view.hint = SCENES[current].hint ?? null;
});
$('best').addEventListener('click', () => {
  if (busy) { say('Wait for this reaction to finish, then search.'); return; }
  const b = bestCell(state, picked); view.hint = b;
  say(b ? `Best cell for ${picked}: column ${b.x + 1}, row ${b.y + 1}. Worth ${n(b.v)} Vitality now.` : 'No empty cell left.');
});
$('speed').addEventListener('change', (e) => { view.speed = +(e.target as HTMLSelectElement).value; });
const setRot = () => { state.cfg = { ...state.cfg, snagRot: $<HTMLInputElement>('rot').checked ? 8 : Infinity }; };
$('rot').addEventListener('change', setRot);
document.querySelectorAll<HTMLInputElement>('[name=tool]').forEach((r) => r.addEventListener('change', () => { tool = r.value; $('ageRow').hidden = tool !== 'set'; }));
$('age').addEventListener('input', () => { $('ageOut').textContent = $<HTMLInputElement>('age').value; });

const choose = (name: string) => {
  picked = name; $('card').textContent = CARDS[name];
  document.querySelectorAll<HTMLInputElement>('[name=tree]').forEach((r) => { r.checked = r.value === name; });
};
for (const name of Object.keys(CARDS)) {
  const l = document.createElement('label'); l.style.setProperty('--c', colourOf(name));
  l.innerHTML = `<input type="radio" name="tree" value="${name}"><span>${name.replace('Strangler ', '')}</span>`;
  l.querySelector('input')!.addEventListener('change', () => choose(name)); $('palette').append(l);
}
function load(id: string) {
  const s = SCENES[id]; current = id; history = [];
  reset(s.make(), 0, s.say);
  setRot(); choose(s.tree); view.hint = s.hint ?? null;
}
document.querySelectorAll<HTMLInputElement>('[name=scene]').forEach((r) => r.addEventListener('change', () => load(r.value)));
load('example');
