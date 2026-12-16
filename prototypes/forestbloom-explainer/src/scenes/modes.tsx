// Breeding experiment (08): what a birth becomes in each of the five modes.
import { makeScene2D, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, CELL, counter, float, leave, link, pop, pulse, tree } from '../kit';
import { C, FONT, TAG, VERB } from '../theme';

const SEED = '#9C7C9A';

function setup(view: any) {
  const cap = new Caption(view);
  const board = new Board(5, 4, new Vector2(370, 10), view);
  const layer = new Node({ position: board.origin }); view.add(layer);
  const P = (n: string, x: number, y: number) => { const t = tree(n); t.position(board.at(x, y)); t.scale(0); layer.add(t); return t; };
  return { cap, board, layer, P };
}
function badge(t: Node, text: string) {
  const b = new Rect({ x: 26, y: -30, width: 54, height: 30, radius: 10, fill: C.ink });
  b.add(new Txt({ text, fontSize: 17, fontWeight: 700, fill: '#fff', fontFamily: FONT.body }));
  t.add(b); return b;
}
function* breed(layer: Node, from: Node, to: Node) {
  yield* pulse(from);
  yield* link(layer, from.position(), to.position(), VERB.change);
  const s = tree('Seed', SEED); s.position(to.position()); s.scale(0.35); layer.add(s);
  return s;
}

export const hand = makeScene2D(function* (view) {
  const { cap, layer, P } = setup(view);
  yield* cap.say('Hand: the child is a card', 'Today a child goes to your hand. You plant it later, using your one placement for the season.');
  const L = P('Linden', 1, 1), R = P('Rowan', 2, 1);
  yield* all(pop(L), pop(R));
  const tray = new Rect({ x: 0, y: 300, width: 1100, height: 90, radius: 14, fill: C.panel, stroke: C.line, lineWidth: 2 });
  view.add(tray);
  for (let i = 0; i < 5; i++) {
    const s = yield* breed(layer, L, R);
    yield* all(s.position(new Vector2(-480 + i * 90, 300).sub(layer.position()), 0.5, easeInOutCubic), s.scale(0.8, 0.5));
  }
  yield* cap.say('Seedlings pile up', 'Breeders bred more breeders. Before the draw fix they filled the hand and blocked fresh trees. Best median score late, but a gamble: 2,773 to 73,188.', 3);
});

export const graft = makeScene2D(function* (view) {
  const { cap, layer, P } = setup(view);
  yield* cap.say('Graft: the child joins a parent', 'The child merges into the parent that scores (or the partner). That tree gains a level: +0.5 to its multiplier for each level.');
  const L = P('Linden', 1, 1), O = P('Oak', 2, 1);
  yield* all(pop(L), pop(O));
  let b: Rect | null = null;
  for (let lv = 1; lv <= 3; lv++) {
    const s = yield* breed(layer, L, O);
    yield* all(s.scale(0, 0.35), s.opacity(0, 0.35));
    s.remove();
    if (b) b.remove();
    b = badge(O, `Lv ${lv}`);
    yield* all(pulse(O), float(layer, `×${1 + lv * 0.5}`, O.position(), VERB.boost));
  }
  yield* cap.say('Steady, but levels die', 'Breeding always helps a little: the worst run scored 14,468, five times the worst hand run. But a level dies with its tree.', 3);
});

export const sprout = makeScene2D(function* (view) {
  const { cap, board, layer, P } = setup(view);
  yield* cap.say('Sprout: the child grows on its own', 'The child takes root on a free cell next to its parent. It is a sapling and starts acting after 2 seasons. No free cell: the seed is lost.');
  const L = P('Linden', 2, 1), R = P('Rowan', 3, 1);
  yield* all(pop(L), pop(R));
  const spots = [[1, 0], [1, 1], [1, 2], [2, 2], [3, 0]];
  const saplings: Node[] = [];
  for (const [x, y] of spots) {
    const s = yield* breed(layer, L, R);
    yield* all(s.position(board.at(x, y), 0.4, easeOutCubic), s.scale(0.55, 0.4));
    saplings.push(s);
  }
  yield* all(...saplings.map((s) => s.scale(0.95, 0.6, easeOutCubic)));
  yield* cap.say('Families, then blight', 'Breeding explodes (81 births a run) and saplings of one family stand together, so one young kill wipes them all: 73 blight snags.', 3);
});

export const grove = makeScene2D(function* (view) {
  const { cap, board, layer, P } = setup(view);
  yield* cap.say('Grove: four become one', 'Children sprout as in Sprout. When four trees sharing a tag stand in a 2 × 2 square, they fuse into one tree with 3 levels.');
  const sq = [P('Oak', 1, 1), P('Birch', 2, 1), P('Aspen', 1, 2), P('Alder', 2, 2)];
  yield* sequence(0.1, ...sq.map((t) => pop(t)));
  yield* waitFor(0.4);
  const keep = sq[0];
  yield* all(...sq.slice(1).map((t) => all(t.position(keep.position(), 0.5, easeInOutCubic), t.scale(0.3, 0.5))));
  yield* all(...sq.slice(1).map((t) => leave(t, 0.15)));
  yield* keep.scale(1.35, 0.3, easeOutCubic);
  badge(keep, 'Lv 3');
  yield* cap.say('Weakest as written', 'Fusing throws away three scoring trees for three levels on one. Only about 2 groves form a run; median score 18,133.', 3);
});

export const bank = makeScene2D(function* (view) {
  const { cap, layer, P } = setup(view);
  yield* cap.say('Bank: births are seeds', 'Each birth adds one seed to a store. A test tree, Hazel, cashes the store in: every 2 seasons, 0.2 × seeds for each tree next to it.');
  const L = P('Linden', 1, 1), R = P('Rowan', 2, 1), H = P('Hazel', 1, 2), O = P('Oak', 2, 2);
  yield* all(pop(L), pop(R), pop(H), pop(O));
  const seeds = counter(view, -470, 280, 'Seeds');
  for (let i = 1; i <= 5; i++) {
    const s = yield* breed(layer, L, R);
    yield* all(s.position(new Vector2(-380, 280).sub(layer.position()), 0.5, easeInOutCubic), s.opacity(0, 0.5));
    s.remove(); seeds.text(String(i));
  }
  yield* pulse(H);
  yield* all(float(layer, '+1', O.position(), VERB.add), float(layer, '+1', L.position(), VERB.add), float(layer, '+1', R.position(), VERB.add));
  yield* cap.say('Fastest start, steadiest', 'Year-4 median 4,150, the best of all modes; worst run 17,883. Part of that is Hazel being an extra tree in the draws.', 3);
});
