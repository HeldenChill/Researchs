// How a child is made (05, child S1-1): each part from one parent, a check that the parts fit, a small chance of mutation.
import { makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutCubic, sequence, waitFor } from '@motion-canvas/core';
import { C, FONT, PART, TAG, VERB } from '../theme';

const ROWS = [
  { part: 'tags', L: 'broadleaf, flowering', R: 'flowering', pick: 'R' },
  { part: 'lifespan', L: '8 seasons', R: '10 seasons', pick: 'L' },
  { part: 'when', L: 'every 2', R: 'every 1', pick: 'L' },
  { part: 'where', L: 'range 2', R: 'range 1', pick: 'L' },
  { part: 'which', L: 'flowering, pick 1', R: 'snags, all', pick: 'R' },
  { part: 'do', L: 'create child', R: 'remove, add 20', pick: 'R' },
];

export default makeScene2D(function* (view) {
  view.add(<Txt text={'Linden × Rowan'} x={-600} y={-310} offset={[-1, 0]} fontFamily={FONT.display} fontWeight={700} fontSize={44} fill={C.ink} />);
  const X = { part: -470, L: -180, R: 140, child: 450 };
  const head = (t: string, x: number, c: string) => view.add(<Txt text={t} x={x} y={-230} fontFamily={FONT.body} fontWeight={700} fontSize={28} fill={c} />);
  head('Linden', X.L, TAG.flowering); head('Rowan', X.R, TAG.flowering); head('Child', X.child, C.ink);
  const cells: { L: Rect; R: Rect; y: number; row: any }[] = [];
  ROWS.forEach((row, i) => {
    const y = -160 + i * 66;
    view.add(<Txt text={row.part} x={X.part} y={y} fontFamily={FONT.body} fontSize={24} fill={C.muted} />);
    const mk = (t: string, x: number) => { const r = new Rect({ x, y, width: 280, height: 52, radius: 10, fill: C.panel, stroke: C.line, lineWidth: 2 }); r.add(new Txt({ text: t, fontFamily: FONT.body, fontSize: 21, fill: C.ink })); view.add(r); return r; };
    cells.push({ L: mk(row.L, X.L), R: mk(row.R, X.R), y, row });
  });
  const note = new Txt({ x: 0, y: 290, text: 'A coin decides each part. The whole part comes from one parent.', fontFamily: FONT.body, fontSize: 26, fill: C.ink });
  view.add(note);
  yield* waitFor(1.2);
  const childCells: Rect[] = [];
  for (const c of cells) {
    const src = c.row.pick === 'L' ? c.L : c.R;
    yield* src.stroke(C.ink, 0.15);
    const copy = src.clone(); view.add(copy);
    yield* copy.x(X.child, 0.45, easeInOutCubic);
    childCells.push(copy);
    yield* waitFor(0.1);
  }
  yield* waitFor(0.6);
  note.text('Check: a “do” that acts needs a timer. every 2 + remove fits, so nothing is repaired.');
  yield* all(...childCells.slice(2).map((r) => r.stroke(VERB.add, 0.3)));
  yield* waitFor(2);
  note.text('Sometimes (10% chance) a mutation moves one part one step. Say it lands here: range 2 becomes range 3.');
  const where = childCells[3].childAs<Txt>(0);
  yield* all(childCells[3].fill('#F6E7C8', 0.3), where.text('range 3', 0.4));
  yield* waitFor(2);
  note.text('This child: every 2 seasons, clear all snags in range 3, +20 each. No preset tree does that.');
  yield* waitFor(3.2);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
