// The grammar: every rule is When, then Select, then Do. One rule's Do can send a signal that
// another rule's When hears, which is how chains form.
import { Line, makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, easeOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { C, FONT, verbOf } from '../theme';
import { Chip, rise } from '../kit';

const BANK = [
  { label: 'When', colour: C.when, words: ['placed', 'every', 'signal', 'passive'] },
  { label: 'Reach', colour: C.select, words: ['adjacent', 'orth', 'range', 'self', 'here', 'direction', 'enclosed', 'event', 'global'] },
  { label: 'Filter', colour: C.select, words: ['tags', 'notTags', 'building', 'kind', 'tileEmpty', 'tileOrOverwritable', 'terrain', 'neighbours', 'canBeActivated', 'guild'] },
  { label: 'Do', colour: C.ink, words: ['add', 'boost', 'change', 'activate', 'modify'] },
];

// Each sentence lists [bank row, word] picks and the chips shown in the sentence.
const SENTENCES = [
  { who: 'Lumberyard', picks: [[0, 'every'], [1, 'adjacent'], [2, 'tileOrOverwritable'], [3, 'change']],
    chips: [['every 4 weeks', C.when], ['adjacent', C.select], ['tile empty', C.select], ['change: create Lumber', verbOf('change: create Lumber')]] },
  { who: 'Tool Shed', picks: [[0, 'signal'], [1, 'range'], [2, 'tags'], [3, 'add']],
    chips: [['on created Resource', C.when], ['range 4', C.select], ['tags Engineering', C.select], ['add +10 each', verbOf('add +10 each')]] },
  { who: 'Wall', picks: [[0, 'passive'], [1, 'enclosed'], [3, 'boost']],
    chips: [['always', C.when], ['enclosed tiles', C.select], ['boost +3 Mult', verbOf('boost +3 Mult')]] },
];

export default makeScene2D(function* (view) {
  const bankChips: Record<string, Rect> = {};
  const rows: Rect[] = [];
  BANK.forEach((b, i) => {
    const y = -290 + i * 66;
    const row = (<Rect layout direction={'row'} gap={8} alignItems={'center'} x={-560} offsetX={-1} y={y} opacity={0} />) as Rect;
    row.add(<Txt text={b.label} width={110} fontFamily={FONT.display} fontWeight={700} fontSize={26} fill={b.colour} />);
    b.words.forEach((w) => {
      const chip = Chip({ text: w, colour: i === 3 ? verbOf(w) : b.colour, size: i === 2 ? 15 : 19 });
      chip.opacity(0.28);
      bankChips[i + ':' + w] = chip;
      row.add(chip);
    });
    rows.push(row);
    view.add(row);
  });

  const line = createRef<Line>();
  view.add(<Line ref={line} points={[[-560, -40], [560, -40]]} stroke={C.line} lineWidth={2} end={0} />);

  yield* sequence(0.15, ...rows.map((r) => rise(r, 0.45)));
  yield* line().end(1, 0.5, easeOutCubic);
  yield* waitFor(0.4);

  const sentenceRows: Rect[] = [];
  for (let s = 0; s < SENTENCES.length; s++) {
    const S = SENTENCES[s];
    const y = 30 + s * 92;
    const row = (<Rect layout direction={'row'} gap={12} alignItems={'center'} x={-560} offsetX={-1} y={y} />) as Rect;
    row.add(<Txt text={S.who} width={170} fontFamily={FONT.body} fontWeight={700} fontSize={26} fill={C.ink} />);
    view.add(row);
    sentenceRows.push(row);
    const words = S.picks.map(([r, w]) => bankChips[r + ':' + w]);
    yield* all(...words.map((c) => all(c.opacity(1, 0.3), c.scale(1.1, 0.3, easeOutCubic))));
    const made: Rect[] = S.chips.map(([t, col]) => { const c = Chip({ text: t as string, colour: col as string, size: 22 }); c.opacity(0); row.add(c); return c; });
    yield* sequence(0.22, ...made.map((c) => all(c.opacity(1, 0.3), c.scale(0.6).scale(1, 0.35, easeOutCubic))));
    yield* waitFor(1.4);
    yield* all(...words.map((c) => all(c.opacity(0.28, 0.3), c.scale(1, 0.3))));
    if (s === 1) {
      // Chain: Lumberyard's create sends a created signal that Tool Shed hears.
      const from = sentenceRows[0].children()[4] as Rect;
      const to = sentenceRows[1].children()[1] as Rect;
      const a = from.absolutePosition().transformAsPoint(view.worldToLocal()).add(new Vector2(0, 20));
      const b = to.absolutePosition().transformAsPoint(view.worldToLocal()).add(new Vector2(0, -20));
      const arc = createRef<Line>();
      const note = createRef<Txt>();
      const mid = new Vector2((a.x + b.x) / 2, a.y + 22);
      view.add(<Line ref={arc} points={[a, mid, b]} radius={40} stroke={C.when} lineWidth={5} lineDash={[12, 8]} endArrow arrowSize={16} end={0} />);
      view.add(<Txt ref={note} text={'created Lumber is a signal'} x={-560} y={mid.y + 2} offsetX={-1} fontFamily={FONT.body} fontSize={19} fontStyle={'italic'} fill={C.when} opacity={0} />);
      yield* arc().end(1, 0.8, easeInOutCubic);
      yield* note().opacity(1, 0.3);
      yield* waitFor(2.2);
      yield* all(arc().opacity(0, 0.3), note().opacity(0, 0.3));
      arc().remove(); note().remove();
    }
  }
  yield* waitFor(2.5);
  yield* all(...sentenceRows.map((r) => r.opacity(0, 0.35)), ...rows.map((r) => r.opacity(0, 0.35)), line().opacity(0, 0.35));
  sentenceRows.forEach((r) => r.remove());
});
