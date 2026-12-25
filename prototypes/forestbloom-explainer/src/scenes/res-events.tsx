// The five events a tree can hear: how often one is answered today, what the best new tree adds, and who wants whose place.
// Numbers from the saved games (research.json). The bot shown plants no bred seed.
import { makeScene2D, Circle, Line, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { leave, pop, pulse } from '../kit';
import { C, FONT, PART, TAG, VERB } from '../theme';
import data from '../research.json';

const { today, best, trees } = data.events;
const Y = [-190, -90, 10, 110, 210], SQ = 40, LEFT = -400;

export default makeScene2D(function* (view) {
  const txt = (parent: Node, text: string, x: number, y: number, size = 28, fill = C.ink, weight = 400) => {
    const t = new Txt({ text, x, y, fontSize: size, fill, fontWeight: weight, fontFamily: FONT.body, textAlign: 'center' });
    parent.add(t); return t;
  };
  const table = new Node({});
  view.add(table);
  const title = txt(view, 'How often does a tree answer?', 0, -300, 38, C.ink, 700);

  // Ten squares; a part share fills part of a square.
  const rows = today.map((row, i) => {
    txt(table, row.name, -530, Y[i], 30, C.ink, 700);
    const fills = (from: number, to: number) => Array.from({ length: 10 }, (_, k) => {
      const a = Math.max(0, Math.min(1, from / 10 - k)), b = Math.max(0, Math.min(1, to / 10 - k));
      const r = new Rect({ x: LEFT + k * (SQ + 5) - SQ / 2 + a * SQ, y: Y[i], offset: [-1, 0], width: 0, height: SQ, fill: PART.select });
      table.add(r);
      return { r, w: (b - a) * SQ };
    }).filter((f) => f.w > 0);
    for (let k = 0; k < 10; k++) table.add(new Rect({ x: LEFT + k * (SQ + 5), y: Y[i], size: SQ, radius: 4, stroke: C.muted, lineWidth: 2, opacity: 0.5 }));
    const now = fills(0, row.answered[0]);
    const value = txt(table, '', 130, Y[i], 32, C.ink, 700);
    const times = txt(table, `${row.times.toLocaleString('en-US')} times a game`, 400, Y[i], 26, C.muted);
    return { row, fills, now, value, times };
  });
  const grow = (list: { r: Rect; w: number }[]) => sequence(0.05, ...list.map((f) => f.r.width(f.w, 0.18)));
  yield* sequence(0.35, ...rows.map((r) => all(grow(r.now), r.value.text(`${r.row.answered[0]}%`, 0.4))));
  yield* waitFor(3.5);

  // The best new tree for each event: today's answers dim, the new ones are bright.
  yield* title.text('With the best new tree for each', 0.3);
  yield* all(...rows.map((r) => r.times.opacity(0, 0.3)), ...rows.slice(1).flatMap((r) => r.now.map((f) => f.r.opacity(0.4, 0.3))));
  yield* all(rows[0].value.opacity(0.4, 0.3), ...rows[0].now.map((f) => f.r.opacity(0.4, 0.3)));
  const names = ['death', 'birth', 'clearing', 'wake'];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], b = best.find((x) => x.event === names[i - 1])!;
    const why = [...new Set(b.missed.flat())], small = b.wins && b.gain[0] < 10;
    const verdict = small ? 'passes, but tiny' : b.wins ? '✓ passes' : why.includes('long chains') ? '✕ score, long chains' : `✕ score ${Math.min(...b.score).toFixed(2)}, limit 0.8`;
    yield* all(grow(r.fills(b.answered[0][0], b.answered[0][1])), r.value.text(`${b.answered[0][1]}%`, 0.4));
    const mark = txt(table, verdict, 400, Y[i], 30, small ? C.muted : b.wins ? PART.select : VERB.change, 700);
    yield* pop(mark);
    yield* waitFor(0.7);
  }
  yield* waitFor(3);

  // Three of the four best sets take Birch out. Only one can have the place.
  yield* leave(table, 0.4);
  yield* title.text(`${best.filter((b) => b.out === 'Birch').length} new trees want Birch’s place`, 0.3);
  const token = (label: string, fill: string, x: number, y: number) => {
    const n = new Node({ position: [x, y] });
    n.add(new Circle({ size: 128, fill }));
    n.add(new Txt({ text: label.replace(' ', '\n'), fontSize: 24, fontWeight: 700, fill: '#fff', fontFamily: FONT.body, textAlign: 'center' }));
    view.add(n); return n;
  };
  const slot = (x: number, label: string) => {
    view.add(new Rect({ x, y: 0, size: 160, radius: 18, fill: C.ground, stroke: C.muted, lineWidth: 3 }));
    return txt(view, label, x, 120, 28, C.muted, 700);
  };
  const under = slot(0, 'Birch’s place');
  const birch = token('Birch', TAG.broadleaf, 0, 0);
  const wanting = best.filter((b) => b.out === 'Birch').sort((a, b) => Number(b.wins && b.gain[0] >= 10) - Number(a.wins && a.gain[0] >= 10));
  const ys = [0, -170, 170];
  const cands = wanting.map((b, i) => token(b.into, TAG[trees.find((t) => t.name === b.into)!.rule.tags[0]], -420, ys[i]));
  const arrows = cands.map((c) => {
    const to = new Vector2(-95, c.position.y() * 0.25);
    const l = new Line({ points: [c.position().add(new Vector2(78, 0)), to], stroke: C.muted, lineWidth: 4, endArrow: true, arrowSize: 14, end: 0 });
    view.add(l); return l;
  });
  yield* sequence(0.15, ...cands.map((c) => pop(c)));
  yield* all(...arrows.map((l) => l.end(1, 0.4)));
  yield* waitFor(1.2);
  yield* all(leave(birch), ...arrows.map((l) => l.opacity(0, 0.3)));
  yield* all(cands[0].position([0, 0], 0.7, easeInOutCubic), ...cands.slice(1).map((c) => c.opacity(0.3, 0.5)));
  yield* pulse(cands[0]);
  yield* under.text('birth points: ✓ the best one', 0.3);
  yield* under.fill(PART.select, 0.2);
  yield* waitFor(1.2);

  // The planting study's swap uses another place.
  const other = slot(400, 'Yew’s place');
  const waker = token('planting waker', TAG.pioneer, 400, -260);
  waker.opacity(0);
  yield* all(other.opacity(1, 0.3), waker.opacity(1, 0.3), waker.position([400, 0], 0.7, easeInOutCubic));
  txt(view, 'a different place\nnot tested together', 400, 195, 26, VERB.change, 700);
  yield* waitFor(4);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
