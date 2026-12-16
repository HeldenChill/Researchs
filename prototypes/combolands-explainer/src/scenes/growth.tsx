// Pass 3 growth: the registry grows batch by batch to 78, the reduce cuts it to 56, and the Do words stay at 5.
import { Line, makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, easeOutCubic, sequence, waitFor } from '@motion-canvas/core';
import data from '../data.json';
import { C, FONT, KIND_COLOUR } from '../theme';
import { rise } from '../kit';

const STAGES = [
  { id: 'CL-5', name: 'base', add: 28 },
  { id: 'CL-12', name: 'Arcane, Rogues', add: 6 },
  { id: 'CL-14', name: 'Agricultural, Maritime', add: 15 },
  { id: 'CL-15', name: 'Civic, Commercial', add: 13 },
  { id: 'CL-16', name: 'Martial, Frontier', add: 4 },
  { id: 'CL-17', name: 'Councillors, items', add: 12 },
  { id: 'CL-18 to 24', name: 'Reduce', add: -22 },
];

const KIND_NAMES: Record<string, string> = {
  word: 'Do words', when: 'when', reach: 'reach', filter: 'filter', terrain: 'terrain', parameter: 'settings and counters', rowKey: 'row keys', ruleKey: 'rule keys',
};

export default makeScene2D(function* (view) {
  const H = 380; // pixels for 80 words
  const base = 200;
  const unit = H / 80;
  const barW = 105;
  const x0 = -500;
  const step = 145;
  const bars: Rect[] = [];
  const tops: Txt[] = [];
  const names: Txt[] = [];
  const axis = createRef<Line>();
  view.add(<Line ref={axis} points={[[x0 - 30, base], [x0 + step * (STAGES.length - 1) + barW / 2 + 20, base]]} stroke={C.ink} lineWidth={2} end={0} />);
  const title = createRef<Txt>();
  view.add(<Txt ref={title} text={'Words in the registry'} x={-600} offsetX={-1} y={-300} fontFamily={FONT.display} fontWeight={800} fontSize={44} fill={C.ink} opacity={0} />);

  let total = 0;
  STAGES.forEach((s, i) => {
    const x = x0 + i * step;
    const prev = total;
    total += s.add;
    const cut = s.add < 0; // reduce bar: ghost shows the old 78, the bar grows only to the new total
    const ghost = (<Rect x={x} y={base} offsetY={1} width={barW} height={prev * unit} fill={C.line} radius={[6, 6, 0, 0]} />) as Rect;
    const bar = (<Rect x={x} y={cut ? base : base - prev * unit} offsetY={1} width={barW} height={0} fill={i === 0 ? C.ink : cut ? C.do : C.limit} radius={[6, 6, 0, 0]} />) as Rect;
    const top = (<Txt text={`${total}`} x={x} y={base - total * unit - 26} fontFamily={FONT.mono} fontWeight={700} fontSize={28} fill={C.ink} opacity={0} />) as Txt;
    const nm = (<Txt text={cut ? `${s.id}\n${s.name} ${s.add}` : `${s.id}\n${s.name.replace(', ', ',\n')}`} x={x} y={base + 44} fontFamily={FONT.body} fontSize={19} lineHeight={24} fill={C.muted} textAlign={'center'} opacity={0} />) as Txt;
    (bar as any).__h = cut ? total * unit : s.add * unit;
    (ghost as any).__show = i > 0;
    ghost.opacity(0);
    view.add(ghost); view.add(bar); view.add(top); view.add(nm);
    bars.push(bar); tops.push(top); names.push(nm);
    (bar as any).__ghost = ghost;
  });

  // Do words line: stays at 5.
  const doLine = createRef<Line>();
  const doY = base - 5 * unit;
  view.add(<Line ref={doLine} points={STAGES.map((_, i) => [x0 + i * step, doY])} stroke={C.ink} lineWidth={6} end={0} />);
  const doTxt = createRef<Txt>();
  view.add(<Txt ref={doTxt} text={'Do words: 5'} x={x0 + step * (STAGES.length - 1) + 75} offsetX={-1} y={doY - 2} fontFamily={FONT.body} fontWeight={700} fontSize={24} fill={C.ink} opacity={0} />);

  yield* all(rise(title(), 0.4), axis().end(1, 0.6, easeOutCubic));
  for (let i = 0; i < bars.length; i++) {
    const g = (bars[i] as any).__ghost as Rect;
    yield* all(
      (bars[i] as any).__ghost ? g.opacity(i > 0 ? 1 : 0, 0.2) : waitFor(0),
      bars[i].height((bars[i] as any).__h, 0.55, easeOutCubic),
      tops[i].opacity(1, 0.4), names[i].opacity(1, 0.4),
    );
    yield* waitFor(0.35);
  }
  yield* waitFor(0.5);
  yield* doLine().end(1, 1, easeInOutCubic);
  yield* doTxt().opacity(1, 0.4);
  yield* waitFor(2.2);

  // Breakdown of the 56 left, by kind.
  const reg = data.registry as { kind: string }[];
  const counts: Record<string, number> = {};
  reg.forEach((r) => (counts[r.kind] = (counts[r.kind] ?? 0) + 1));
  const kinds = Object.keys(KIND_NAMES).filter((k) => counts[k]);
  yield* all(...bars.map((b) => b.opacity(0.12, 0.4)), ...tops.map((t) => t.opacity(0.12, 0.4)), doLine().opacity(0.12, 0.4), doTxt().opacity(0, 0.3), title().text('Where the 56 sit', 0.5),
    ...bars.map((b) => (b as any).__ghost.opacity(0.12, 0.4)), ...names.map((n) => n.opacity(0, 0.3)), axis().opacity(0.12, 0.4));
  const rows = kinds.map((k, i) => {
    const y = -220 + i * 52;
    const w = counts[k] * 14;
    const r = (<Rect x={-150} offsetX={-1} y={y} width={0} height={34} radius={6} fill={KIND_COLOUR[k] ?? C.muted} />) as Rect;
    const t = (<Txt text={`${KIND_NAMES[k]}  ${counts[k]}`} x={-170} offsetX={1} y={y} fontFamily={FONT.body} fontWeight={600} fontSize={26} fill={C.ink} opacity={0} />) as Txt;
    (r as any).__w = w;
    view.add(r); view.add(t);
    return [r, t] as const;
  });
  yield* sequence(0.12, ...rows.map(([r, t]) => all(r.width((r as any).__w, 0.5, easeOutCubic), t.opacity(1, 0.3))));
  const note = createRef<Txt>();
  view.add(<Txt ref={note} text={'Growth went into where, when and how much. The reduce kept the verbs and the base 28.'} y={280} fontFamily={FONT.body} fontSize={28} fill={C.ink} opacity={0} />);
  yield* rise(note(), 0.4);
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
