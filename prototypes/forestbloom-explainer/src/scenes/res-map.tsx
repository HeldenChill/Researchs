// Every set played, on one map: how often a planting is answered, against chains of 4 per game. Farmer, choosing games.
import { makeScene2D, Circle, Line, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInCubic, easeInOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { pop, pulse } from '../kit';
import { C, FONT, PART, VERB } from '../theme';
import data from '../research.json';

export default makeScene2D(function* (view) {
  const txt = (text: string, x: number, y: number, size = 24, fill = C.ink, weight = 400, opacity = 1) => {
    const t = new Txt({ text, x, y, fontSize: size, fill, fontWeight: weight, fontFamily: FONT.body, opacity });
    view.add(t); return t;
  };
  const L = -470, R = 560, B = 250, T = -300, MAX_X = 80, MAX_Y = 4.5;
  const at = (p: { answered: number; four: number }) => new Vector2(L + (p.answered / MAX_X) * (R - L), B - (p.four / MAX_Y) * (B - T));

  for (const y of [0, 1, 2, 3, 4]) {
    const py = at({ answered: 0, four: y }).y;
    view.add(new Line({ points: [[L, py], [R, py]], stroke: C.line, lineWidth: y ? 1.5 : 3 }));
    txt(String(y), L - 30, py, 24, C.muted);
  }
  for (const x of [0, 20, 40, 60, 80]) txt(`${x}%`, at({ answered: x, four: 0 }).x, B + 30, 24, C.muted);
  txt('plantings answered →', (L + R) / 2, B + 76, 28, C.ink, 700);
  txt('chains of 4 per game ↑', L + 110, T - 30, 28, C.ink, 700);

  const { today, winner, sets } = data.map;
  const dots = [...sets].sort((a, b) => Number(a.inside) - Number(b.inside) || a.answered - b.answered).map((s) => {
    const d = new Circle({ position: at(s), size: s.inside ? 14 : 10, fill: s.inside ? C.muted : C.line, scale: 0 });
    view.add(d); return d;
  });
  const note = txt('each dot: one set of trees', 330, T - 30, 26, C.muted);
  yield* sequence(0.006, ...dots.map((d) => d.scale(1, 0.25)));

  const mark = (p: { answered: number; four: number }, fill: string, size = 30) => {
    const d = new Circle({ position: at(p), size, fill, stroke: C.paper, lineWidth: 4, scale: 0 });
    view.add(d); return d;
  };
  const now = mark(today, C.ink);
  yield* pop(now);
  const nowName = txt('today', at(today).x - 60, at(today).y - 30, 28, C.ink, 700, 0);
  yield* nowName.opacity(1, 0.3);
  yield* waitFor(0.8);

  // The winner: far to the right, down on the floor.
  const win = mark(today, VERB.change);
  const trail = new Line({ points: [at(today), at(winner)], stroke: VERB.change, lineWidth: 4, lineDash: [10, 10], end: 0 });
  view.add(trail);
  yield* pop(win);
  note.text('passed every written rule');
  note.fill(VERB.change);
  yield* all(win.position.x(at(winner).x, 1.1, easeInOutCubic), win.position.y(at(winner).y, 1.1, easeInCubic), trail.end(1, 1.1));
  const lost = txt('no chain of 4 at all', at(winner).x + 80, at(winner).y - 46, 28, VERB.change, 700, 0);
  yield* all(pulse(win), lost.opacity(1, 0.3));
  yield* waitFor(1.8);

  // Where a new set should land: right of today and not below it.
  const a = at(today);
  const good = new Rect({ position: [(a.x + R) / 2, (a.y + T) / 2], width: R - a.x, height: a.y - T, fill: PART.select, opacity: 0 });
  view.add(good); good.moveToBottom();
  note.text('wanted: more answers, chains kept');
  note.fill(PART.select);
  yield* good.opacity(0.14, 0.5);
  const keeps = data.keep.map((k) => mark(k, PART.select, 24));
  yield* sequence(0.2, ...keeps.map((k) => pop(k)));
  const tip = at(data.keep[0]);
  const label = txt(`${data.keep.length} one-tree swaps worth testing`, tip.x + 190, tip.y - 90, 30, PART.select, 700, 0);
  view.add(new Line({ points: [[tip.x + 24, tip.y - 14], [tip.x + 90, tip.y - 70]], stroke: PART.select, lineWidth: 3 }));
  yield* label.opacity(1, 0.3);
  yield* waitFor(4);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
