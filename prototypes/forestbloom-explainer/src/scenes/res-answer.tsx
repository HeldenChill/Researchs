// The same ten plantings on two boards that differ by two trees. A teal ring marks a tree that hears a planting.
// How many of the ten are answered comes from the saved games (research.json); where they fall is a drawing.
import { makeScene2D, Circle, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeOutCubic, Vector2, waitFor } from '@motion-canvas/core';
import { Board, CELL, leave, link, pop, pulse, tree } from '../kit';
import { C, FONT, PART, TAG } from '../theme';
import data from '../research.json';

const HEARS = PART.select;
const SILENT: [string, number, number][] = [['Oak', 2, 0], ['Fig', 0, 2], ['Sequoia', 2, 3], ['Rowan', 4, 2], ['Birch', 4, 1]];
const ASPEN = [0, 0], OUT: [string, number, number][] = [['Elder', 4, 0], ['Yew', 4, 3]];
// Empty cells a seed lands on: beside Aspen, beside a new tree, beside neither.
const BY_ASPEN = [[1, 0], [1, 1], [0, 1]], BY_NEW = [[3, 1], [3, 2], [3, 0]], BY_NONE = [[2, 1], [1, 3], [2, 2], [0, 3]];
const ORDER = 'n a b n a b n b a n'.split(' ');

const short: Record<string, string> = { 'Maple on planting': 'Maple', 'Planting breeder': 'Breeder' };

export default makeScene2D(function* (view) {
  const today = Math.round(data.answered[0].today / 10), after = Math.round(data.answered[0].set / 10);
  if (today !== BY_ASPEN.length || after !== BY_ASPEN.length + BY_NEW.length) throw new Error('res-answer: redraw the spots for the new numbers');

  const word = (text: string, x: number, y: number, size = 24, fill = C.muted, weight = 400) => {
    const t = new Txt({ text, x, y, fontSize: size, fill, fontWeight: weight, fontFamily: FONT.body });
    view.add(t); return t;
  };
  const side = (x: number, title: string) => {
    const board = new Board(5, 4, new Vector2(x, -70), view);
    const layer = new Node({ position: board.origin });
    view.add(layer);
    word(title, x, -300, 34, C.ink, 700);
    const boxes = ORDER.map((_, i) => {
      const r = new Rect({ x: x - 189 + i * 42, y: 180, size: 36, radius: 6, stroke: C.muted, lineWidth: 2, opacity: 0.6 });
      view.add(r); return r;
    });
    const tally = word('', x, 245, 40, C.ink, 700);
    const put = (n: Node, cx: number, cy: number) => { n.position(board.at(cx, cy)); layer.add(n); return n; };
    const ear = (cx: number, cy: number) => put(new Circle({ size: CELL - 8, stroke: HEARS, lineWidth: 7 }), cx, cy);
    return { board, layer, boxes, tally, put, ear, count: 0, ears: [] as [number, number, Node, Node][] };
  };
  const left = side(-310, 'Today'), right = side(310, 'Two trees swapped');

  for (const s of [left, right]) {
    for (const [n, x, y] of SILENT) s.put(tree(n), x, y);
    const aspen = s.put(tree('Aspen'), ASPEN[0], ASPEN[1]);
    s.ears.push([ASPEN[0], ASPEN[1], aspen, s.ear(ASPEN[0], ASPEN[1])]);
  }
  const oldLeft = OUT.map(([n, x, y]) => left.put(tree(n), x, y));
  const oldRight = OUT.map(([n, x, y]) => right.put(tree(n), x, y));
  void oldLeft;
  word('teal ring: this tree hears a planting', 0, 320, 26, HEARS, 700);
  yield* waitFor(1);

  // Two trees leave the right board, two that hear a planting take their places.
  for (let i = 0; i < OUT.length; i++) {
    const [name, x, y] = OUT[i], into = data.winner.find(([o]) => o === name)![1];
    yield* leave(oldRight[i]);
    const n = right.put(tree(short[into], into === 'Planting breeder' ? TAG.flowering : TAG.broadleaf), x, y);
    const ring = right.ear(x, y);
    right.ears.push([x, y, n, ring]);
    yield* all(pop(n), pop(ring));
  }
  yield* waitFor(0.8);

  const next = { a: 0, b: 0, n: 0 };
  const cells = { a: BY_ASPEN, b: BY_NEW, n: BY_NONE };
  for (let i = 0; i < ORDER.length; i++) {
    const k = ORDER[i] as keyof typeof next, [x, y] = cells[k][next[k]++];
    const moves = [left, right].map((s) => {
      const seed = s.put(new Circle({ size: 34, fill: C.ink }), x, y);
      const to = seed.position();
      seed.position(to.add(new Vector2(0, -40))).opacity(0);
      const heard = s.ears.find(([ex, ey]) => Math.abs(ex - x) <= 1 && Math.abs(ey - y) <= 1);
      return (function* () {
        yield* all(seed.opacity(1, 0.12), seed.position(to, 0.2, easeOutCubic));
        if (heard) {
          s.count++;
          yield* all(link(s.layer, to, s.board.at(heard[0], heard[1]), HEARS), pulse(heard[2]), s.boxes[i].fill(HEARS, 0.3), s.boxes[i].stroke(HEARS, 0.3), s.boxes[i].opacity(1, 0.3));
        } else {
          yield* all(s.boxes[i].fill(C.line, 0.3), s.boxes[i].opacity(1, 0.3), waitFor(0.5));
        }
        s.tally.text(`${s.count} of ${i + 1} answered`);
        yield* leave(seed, 0.15);
      })();
    });
    yield* all(...moves);
  }
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
