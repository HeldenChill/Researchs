// A tree is a sentence: the same four slots filled with different words make different trees.
import { Layout, makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, easeOutCubic, sequence, waitFor } from '@motion-canvas/core';
import { tree, pop, leave } from '../kit';
import { C, FONT, PART, TAG, VERB } from '../theme';

const TREES = [
  { name: 'Oak', parts: ['every 2 seasons', 'trees in range 1', 'tagged broadleaf', 'add 10 each'], verb: 'add', note: 'A feeder: fires on a timer and scores for every broadleaf neighbour.' },
  { name: 'Willow', parts: ['always', 'trees in range 1', 'any tree', 'modify timer −1'], verb: 'modify', note: 'A shaper: never fires itself, but its neighbours fire one season sooner.' },
  { name: 'Linden', parts: ['every 2 seasons', 'pick 1 in range 2', 'tagged flowering', 'change: create child'], verb: 'change', note: 'A pollinator: pairs with a flowering tree and makes a seedling.' },
  { name: 'Fig', parts: ['every 2 seasons', 'pick 1 in range 1', 'tagged broadleaf', 'remove, add 10 × age'], verb: 'change', note: 'A predator: kills a neighbour and scores its age.' },
];
const SLOTS = ['When', 'Where', 'Which', 'Do'];

export default makeScene2D(function* (view) {
  view.add(<Txt text={'A tree is one sentence'} x={-600} y={-300} offset={[-1, 0]} fontFamily={FONT.display} fontWeight={700} fontSize={44} fill={C.ink} />);
  const colours = (verb: string) => [PART.when, PART.select, PART.select, VERB[verb]];
  const chips: Rect[] = [];
  const texts: Txt[] = [];
  SLOTS.forEach((s, i) => {
    const x = -450 + i * 300;
    view.add(<Txt text={s} x={x} y={-150} fontFamily={FONT.body} fontSize={24} fill={C.muted} />);
    const r = new Rect({ x, y: -80, width: 270, height: 74, radius: 14, fill: PART.when, opacity: 0 });
    const t = new Txt({ text: '', fontFamily: FONT.body, fontWeight: 700, fontSize: 24, fill: '#fff' });
    r.add(t); view.add(r); chips.push(r); texts.push(t);
  });
  const note = new Txt({ x: 0, y: 220, text: '', fontFamily: FONT.body, fontSize: 28, fill: C.ink, width: 900, textWrap: true, textAlign: 'center' });
  view.add(note);
  for (const tr of TREES) {
    const tok = tree(tr.name); tok.position([0, 80]); tok.scale(0); view.add(tok);
    const cols = colours(tr.verb);
    chips.forEach((c, i) => { c.fill(cols[i]); texts[i].text(tr.parts[i]); c.y(-60); });
    yield* sequence(0.12, ...chips.map((c) => all(c.opacity(1, 0.3), c.y(-80, 0.3, easeOutCubic))));
    yield* pop(tok, 0.35);
    note.text(tr.note);
    yield* note.opacity(0, 0).to(1, 0.3);
    yield* waitFor(2.6);
    yield* all(...chips.map((c) => c.opacity(0, 0.2)), leave(tok, 0.2), note.opacity(0, 0.2));
  }
});
