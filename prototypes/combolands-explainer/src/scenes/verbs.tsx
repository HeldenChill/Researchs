// Hero: every item of the game as one square; each of the 5 Do words lights the items that use it.
import { makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, easeOutCubic, sequence, waitFor } from '@motion-canvas/core';
import data from '../data.json';
import { C, FONT, GUILD, VERB, VERB_GLOW } from '../theme';
import { Label, rise } from '../kit';

const VERBS = [
  { w: 'add', c: VERB.add, g: VERB_GLOW.add, say: 'puts a number into a counter: score, gold, votes' },
  { w: 'change', c: VERB.change, g: VERB_GLOW.change, say: 'creates, removes or transforms a piece' },
  { w: 'boost', c: VERB.boost, g: VERB_GLOW.boost, say: 'raises the Mult of a target' },
  { w: 'modify', c: VERB.modify, g: VERB_GLOW.modify, say: 'rewrites another rule: its reach, timer, targets' },
  { w: 'activate', c: VERB.activate, g: VERB_GLOW.activate, say: 'makes another building fire now' },
];

export default makeScene2D(function* (view) {
  const items = data.items as { name: string; group: string; do: string[] }[];
  const COLS = 20;
  const S = 34;
  const GAP = 6;
  const gridW = COLS * (S + GAP);
  const x0 = -600 + S / 2;
  const y0 = -215;
  const squares: Rect[] = [];
  const grid = createRef<Rect>();
  view.add(<Rect ref={grid} />);
  items.forEach((it, i) => {
    const sq = (
      <Rect size={S} radius={6} fill={GUILD[it.group] ?? C.muted}
        x={x0 + (i % COLS) * (S + GAP)} y={y0 + Math.floor(i / COLS) * (S + GAP)} opacity={0} scale={0.4} />
    ) as Rect;
    squares.push(sq);
    grid().add(sq);
  });

  const head = createRef<Txt>();
  const sub = createRef<Txt>();
  view.add(<Label refx={head} text={'175 things in the game'} x={-600 + gridW / 2 - 4} y={-285} size={40} weight={700} family={FONT.display} opacity={0} />);
  view.add(<Label refx={sub} text={'132 buildings, 12 grown forms, 15 councillors, 16 items'} x={-600 + gridW / 2 - 4} y={160} size={24} fill={C.muted} opacity={0} />);

  // Verb column on the right.
  const verbTxt: Txt[] = [];
  const countTxt: Txt[] = [];
  const col = createRef<Rect>();
  view.add(<Rect ref={col} />);
  VERBS.forEach((v, i) => {
    const y = -250 + i * 64;
    const t = (<Txt text={v.w} x={330} y={y} fontFamily={FONT.display} fontWeight={800} fontSize={46} fill={v.c} offsetX={-1} opacity={0} />) as Txt;
    const n = (<Txt text={''} x={600} y={y} fontFamily={FONT.mono} fontWeight={600} fontSize={30} fill={v.c} offsetX={1} opacity={0} />) as Txt;
    verbTxt.push(t); countTxt.push(n);
    col().add(t); col().add(n);
  });
  const say = createRef<Txt>();
  view.add(<Txt ref={say} text={''} x={0} y={270} fontFamily={FONT.body} fontSize={32} fill={C.ink} width={1100} textAlign={'center'} />);
  const coda = createRef<Txt>();
  view.add(<Txt ref={coda} text={"Five verbs did every action in the game."} y={270} fontFamily={FONT.display} fontWeight={700} fontSize={44} fill={C.ink} opacity={0} />);

  // Entrance: squares arrive row by row.
  yield* all(rise(head(), 0.5), sequence(0.004, ...squares.map((s) => all(s.opacity(1, 0.25), s.scale(1, 0.3, easeOutCubic)))));
  yield* rise(sub(), 0.4);
  yield* waitFor(0.8);
  yield* sequence(0.1, ...verbTxt.map((t) => all(t.opacity(0.35, 0.3), t.x(310, 0.4, easeOutCubic))));

  for (let v = 0; v < VERBS.length; v++) {
    const uses = items.map((it) => it.do.includes(VERBS[v].w));
    const n = uses.filter(Boolean).length;
    say().text(`${VERBS[v].w} ${VERBS[v].say}`);
    yield* all(
      verbTxt[v].opacity(1, 0.3), verbTxt[v].scale(1.12, 0.3, easeOutCubic),
      ...squares.map((s, i) => (uses[i] ? all(s.stroke(VERBS[v].g, 0), s.shadowColor(VERBS[v].g, 0), s.shadowBlur(14, 0.35), s.lineWidth(6, 0.35, easeInOutCubic), s.opacity(1, 0.4)) : s.opacity(0.15, 0.4))),
      countTxt[v].opacity(1, 0.3),
      countTxt[v].text(`${n}`, 0.6),
    );
    yield* waitFor(1.6);
    yield* all(
      verbTxt[v].scale(1, 0.3), verbTxt[v].opacity(0.75, 0.3),
      ...squares.map((s) => all(s.lineWidth(0, 0.3), s.shadowBlur(0, 0.3), s.opacity(1, 0.35))),
    );
  }
  say().text('');
  yield* all(...verbTxt.map((t) => t.opacity(1, 0.4)), coda().opacity(1, 0.5));
  yield* waitFor(3);
  yield* all(head().opacity(0, 0.4), sub().opacity(0, 0.4), coda().opacity(0, 0.4), ...verbTxt.map((t) => t.opacity(0, 0.4)),
    ...countTxt.map((t) => t.opacity(0, 0.4)), ...squares.map((s) => s.opacity(0, 0.4)));
  countTxt.forEach((t) => t.text(''));
});
