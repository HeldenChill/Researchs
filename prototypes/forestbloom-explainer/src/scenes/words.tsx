// One short looping scene per word whose meaning is motion (doc 12, explainer section).
// Left: word and one line; right: a small board. Highlights keep the original colour and add a bright outline.
import { makeScene2D, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeOutCubic, ThreadGenerator, Vector2, waitFor } from '@motion-canvas/core';
import { Board, CELL, float, leave, link, pop, pulse, snag, tree } from '../kit';
import { C, FONT, PART, short, TAG, VERB } from '../theme';
// @ts-ignore plain JS module
import { onePerGroup, TREES } from '../today.mjs';

const OUTLINE = '#FFD23F';
// Amounts on screen are the trees' own.
const step = (name: string, i = 0) => TREES[name].rules[0].do[i];

type Ctx = { view: Node; b: Board; put: (n: Node, x: number, y: number) => Node; note: (t: string) => ThreadGenerator };

function word(_title: string, colour: string, _line: string, body: (c: Ctx) => ThreadGenerator, cols = 5, rows = 3) {
  // The page shows the word and its meaning beside the canvas, so the canvas holds only the board and one result line.
  return makeScene2D(function* (view) {
    const noteTxt = new Txt({ x: 0, y: 290, text: '', width: 1100, textAlign: 'center', fontFamily: FONT.body, fontWeight: 700, fontSize: 40, fill: colour });
    view.add(noteTxt);
    const stage = new Node({ y: -30, scale: cols > 3 && rows > 3 ? 1.15 : 1.5 });
    view.add(stage);
    const b = new Board(cols, rows, new Vector2(0, 0), stage);
    const put = (n: Node, x: number, y: number) => { n.position(b.at(x, y)); b.root.add(n); return n; };
    const note = function* (t: string) { noteTxt.text(t); noteTxt.opacity(0); yield* noteTxt.opacity(1, 0.3); };
    yield* body({ view: stage, b, put, note });
    yield* waitFor(1.2);
  });
}

// Bright outline on cells, faded in and later removed.
function* mark(b: Board, cells: [number, number][], colour = OUTLINE): ThreadGenerator {
  const rs = cells.map(([x, y]) => new Rect({ position: b.at(x, y), size: CELL - 4, radius: 12, stroke: colour, lineWidth: 6, opacity: 0 }));
  rs.forEach((r) => b.root.add(r));
  yield* all(...rs.map((r) => r.opacity(1, 0.3)));
}
const label = (text: string, colour = C.ink, size = 22) => new Txt({ text, fontFamily: FONT.body, fontWeight: 700, fontSize: size, fill: colour });
const card = (text: string, fill = TAG.broadleaf) => { const n = new Rect({ width: 62, height: 78, radius: 8, fill, stroke: '#fff', lineWidth: 3 }); n.add(label(text, '#fff', 14)); return n; };

export const every = word('every N', PART.when, 'Fires once each N years, at year end.', function* ({ b, put, note }) {
  const oak = put(tree('Oak'), 2, 1); put(tree('Birch'), 1, 1); put(tree('Aspen'), 3, 1);
  const s = put(label('year 0', C.muted, 26), 2, -0.7);
  const n = step('Oak').amount;
  for (let i = 1; i <= 4; i++) {
    (s as Txt).text(`year ${i}`);
    yield* waitFor(0.5);
    if (i % 2 === 0) { yield* all(pulse(oak), float(b.root, `+${n}`, b.at(1, 1), VERB.add), float(b.root, `+${n}`, b.at(3, 1), VERB.add)); }
  }
  yield* note(`Oak: every 2 → years 2 and 4, +${n} per pioneer beside it`);
});

export const on = word('on E', PART.when, 'Fires when event E happens in reach: planted, death, remove, activate, birth, choose.', function* ({ b, put, note }) {
  const aspen = put(tree('Aspen'), 2, 1);
  const oak = tree('Oak'); put(oak, 3, 1); yield* pop(oak);
  yield* link(b.root, b.at(3, 1), b.at(2, 1), PART.when);
  yield* all(pulse(aspen), mark(b, [[2, 1]]));
  yield* note('Aspen: on planted → it heard the new Oak');
});

export const reaches = word('reaches C L', PART.when, 'A gate: passes only if counter C is at least L. "not" flips it.', function* ({ b, put, note }) {
  const birch = put(tree('Birch'), 2, 1);
  const life = TREES.Birch.lifespan;
  const age = put(label('age 1', C.muted, 26), 2, -0.7) as Txt;
  for (let a = 1; a <= life; a++) { age.text(`age ${a}`); yield* waitFor(0.45); }
  yield* mark(b, [[2, 1]]);
  yield* leave(birch);
  const s = put(snag(), 2, 1); yield* pop(s);
  yield* note(`the world: reaches age ${life}, the Birch’s life → it dies`);
});

export const range = word('range r', PART.select, 'Cells within distance r, in a shape.', function* ({ b, put, note }) {
  put(tree('Oak'), 2, 2);
  const cells = (pred: (dx: number, dy: number) => boolean) => {
    const o: [number, number][] = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const dx = x - 2, dy = y - 2; if ((dx || dy) && pred(dx, dy)) o.push([x, y]); }
    return o;
  };
  const sq = (r: number) => (dx: number, dy: number) => Math.max(Math.abs(dx), Math.abs(dy)) <= r;
  const cr = (r: number) => (dx: number, dy: number) => (dx === 0 || dy === 0) && sq(r)(dx, dy);
  const dg = (r: number) => (dx: number, dy: number) => Math.abs(dx) === Math.abs(dy) && sq(r)(dx, dy);
  const steps: [string, (dx: number, dy: number) => boolean, string][] = [
    ['range 1: square, every cell around', sq(1), PART.select],
    ['range 2 cross: straight lines', cr(2), PART.select],
    ['range 2 diagonal: corner lines', dg(2), PART.select],
    ['range 2 cross, range 1 diagonal: parts add up', (dx, dy) => cr(2)(dx, dy) || dg(1)(dx, dy), OUTLINE],
  ];
  for (const [text, pred, colour] of steps) {
    const marks = cells(pred).map(([x, y]) => new Rect({ position: b.at(x, y), size: CELL - 4, radius: 12, stroke: colour, lineWidth: 6, opacity: 0 }));
    marks.forEach((m) => b.root.add(m));
    yield* all(note(text), ...marks.map((m) => m.opacity(1, 0.3)));
    yield* waitFor(1.6);
    yield* all(...marks.map((m) => m.opacity(0, 0.25)));
    marks.forEach((m) => m.remove());
  }
}, 5, 5);

export const roots = word('roots', PART.select, 'Living trees joined to the source through touching living trees.', function* ({ b, put, note }) {
  const chain = [[0, 1], [1, 1], [2, 1], [2, 2]].map(([x, y]) => put(tree('Aspen'), x, y));
  put(tree('Oak'), 4, 1);
  yield* mark(b, [[0, 1], [1, 1], [2, 1], [2, 2]], PART.select);
  for (const t of chain) yield* pulse(t);
  yield* note('the Oak at the far side has a gap: not joined');
});

export const inPlace = word('in P', PART.select, 'Things in place P: board, hand, store, pool.', function* ({ view, note }) {
  const places = ['board', 'hand', 'store', 'pool'];
  const boxes = places.map((p, i) => {
    const r = new Rect({ x: -255 + i * 170, y: 0, width: 150, height: 110, radius: 14, fill: C.panel, stroke: C.line, lineWidth: 3 });
    r.add(new Txt({ text: p, y: -70, fontFamily: FONT.body, fontSize: 22, fill: C.muted }));
    r.add(card('seed')); view.add(r); return r;
  });
  yield* all(boxes[2].stroke(OUTLINE, 0.3), boxes[2].lineWidth(7, 0.3));
  yield* note('W9: in store, cards → every stored seed ages');
}, 0, 0);

export const event = word('event', PART.select, 'The source and the affected thing of the event that fired this sentence.', function* ({ b, put, note }) {
  put(tree('Linden'), 1, 1); put(tree('Birch'), 2, 1);
  const child = put(card('child', TAG.flowering), 4, 1);
  yield* pop(child);
  yield* mark(b, [[1, 1], [2, 1]]);
  yield* note('W7: on birth, event → both parents, nobody else');
});

export const pick = word('pick N by W', PART.select, 'Keeps N targets chosen by random, oldest or player.', function* ({ b, put, note }) {
  put(tree('Linden'), 2, 1);
  const ages = [[1, 1, 2], [3, 1, 6], [2, 0, 4], [2, 2, 1]];
  for (const [x, y, a] of ages) { put(tree('Oak'), x, y); put(label(`${a}`, C.ink, 20), x + 0.35, y - 0.35); }
  yield* note('pick 1 by oldest → age 6');
  yield* mark(b, [[3, 1]]);
});

export const activate = word('activate', VERB.activate, 'Target fires its every rules now, and its on activate rules.', function* ({ b, put, note }) {
  put(tree('Elder'), 1, 1); const oak = put(tree('Oak'), 2, 1); put(tree('Birch'), 3, 1);
  yield* link(b.root, b.at(1, 1), b.at(2, 1), VERB.activate);
  const n = step('Oak').amount;
  yield* all(pulse(oak), float(b.root, `+${n}`, b.at(1, 1), VERB.add), float(b.root, `+${n}`, b.at(3, 1), VERB.add));
  yield* note('Oak fires now, not waiting for its timer');
});

export const remove = word('remove', VERB.change, 'Target leaves: a tree becomes a dead tree; a dead tree or a card disappears.', function* ({ b, put, note }) {
  put(tree('Rowan'), 1, 1); const s = put(snag(), 2, 1);
  yield* waitFor(0.5);
  yield* link(b.root, b.at(1, 1), b.at(2, 1), VERB.change);
  yield* all(leave(s), float(b.root, `+${step('Rowan', 1).amount}`, b.at(2, 1), VERB.add));
  yield* note('Rowan: remove → the dead tree is gone, the cell is free');
});

export const createChild = word('create child', VERB.change, 'A new card bred from source and target, sent TO a place.', function* ({ view, b, put, note }) {
  put(tree('Linden'), 1, 1); put(tree('Rowan'), 2, 1);
  const store = new Rect({ x: 330, y: 0, width: 160, height: 110, radius: 14, fill: C.panel, stroke: C.line, lineWidth: 3 });
  store.add(new Txt({ text: 'store', y: -70, fontFamily: FONT.body, fontSize: 22, fill: C.muted })); view.add(store);
  const c = card('child', TAG.flowering); c.position(b.at(1.5, 1)); view.add(c); yield* pop(c);
  yield* c.position(store.position(), 0.7, easeOutCubic);
  yield* note('create child to store: mixes both parents');
});

export const createCopy = word('create copy', VERB.change, 'A new card copied from the target card, sent TO a place.', function* ({ view, note }) {
  const pool = new Rect({ x: -200, y: 0, width: 160, height: 110, radius: 14, fill: C.panel, stroke: C.line, lineWidth: 3 });
  const hand = new Rect({ x: 200, y: 0, width: 160, height: 110, radius: 14, fill: C.panel, stroke: C.line, lineWidth: 3 });
  pool.add(new Txt({ text: 'pool', y: -70, fontFamily: FONT.body, fontSize: 22, fill: C.muted })); pool.add(card('Oak'));
  hand.add(new Txt({ text: 'hand', y: -70, fontFamily: FONT.body, fontSize: 22, fill: C.muted }));
  view.add(pool); view.add(hand);
  const c = card('Oak'); c.position(pool.position()); view.add(c);
  yield* c.position(hand.position(), 0.7, easeOutCubic);
  yield* note('W11: copy, the original stays (child would mix two)');
}, 0, 0);

export const modifyTimer = word('modify timer', VERB.modify, "Target's every N changes by AMOUNT (minimum 1).", function* ({ b, put, note }) {
  put(tree('Willow'), 1, 1); put(tree('Oak'), 2, 1);
  const t = put(label('every 2', PART.when, 22), 2, 1.7) as Txt;
  yield* link(b.root, b.at(1, 1), b.at(2, 1), VERB.modify);
  t.text('every 1'); yield* mark(b, [[2, 1]]);
  yield* note('Older sets. Willow: modify timer −1 → Oak fires every year');
});

export const modifyTags = word('modify tags', VERB.modify, 'Target gains tags AMOUNT: tag values or "mine" (the source tags).', function* ({ b, put, note }) {
  const s = put(snag(), 2, 1);
  yield* waitFor(0.4);
  yield* leave(s);
  const s2 = put(snag(true), 2, 1); yield* pop(s2);
  put(label('+ blight + broadleaf', TAG.blight, 20), 2, 1.7);
  yield* note('Older sets. W3: modify tags blight + mine');
});

export const read = word('read V × k', VERB.add, 'The amount is value V times k.', function* ({ b, put, note }) {
  const sequoia = put(tree('Sequoia'), 2, 1); put(label('age 5', C.muted, 20), 2, 1.7);
  const k = step('Sequoia').amount.times;
  yield* waitFor(0.6);
  yield* all(pulse(sequoia), float(b.root, `+${5 * k}`, b.at(2, 1), VERB.add));
  yield* note(`Sequoia: add read age × ${k} = 5 × ${k} = ${5 * k}`);
});

export const to = word('to C', VERB.add, 'The counter or place that receives the step.', function* ({ b, put, note }) {
  put(tree('Alder'), 1, 1); put(tree('Oak'), 2, 1);
  const soil = put(label('soil 0', TAG.deadwood, 22), 2, 1.7) as Txt;
  yield* link(b.root, b.at(1, 1), b.at(2, 1), C.soil);
  yield* float(b.root, `+${step('Alder').amount}`, b.at(2, 1), C.soil);
  soil.text(`soil ${step('Alder').amount}`); yield* mark(b, [[2, 1]]);
  yield* note('Alder: add 1 to soil, not to vitality');
});

export const onePer = word('one per group', PART.select, 'Keeps one target from each group, the oldest.', function* ({ b, put, note }) {
  const run = onePerGroup();
  const at = new Map<string, any>(run.board.map((t: any) => [t.name, t]));
  const ages: Node[] = [];
  for (const t of run.board) {
    put(tree(short(t.name)), t.x + 1, t.y);
    ages.push(put(label(`${t.age}`, C.ink, 20), t.x + 1.38, t.y - 0.38));
  }
  yield* note('the Maple looks around: four groups stand beside it');
  yield* waitFor(1.2);
  yield* mark(b, run.picked.map((n: string) => [at.get(n).x + 1, at.get(n).y] as [number, number]));
  ages.forEach((l) => l.moveToTop()); // above the outlines
  yield* all(...run.picked.map((n: string) => float(b.root, `+${run.each}`, b.at(at.get(n).x + 1, at.get(n).y), VERB.add)));
  yield* note(`the oldest of each group: ${run.picked.length} × ${run.each} = ${run.total}`);
});
