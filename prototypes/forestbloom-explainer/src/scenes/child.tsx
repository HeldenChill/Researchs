// How a child is made: a coin picks the body, the other parent's ability joins small, then the numbers roll.
// Both children come from the simulator's merge (src/today.mjs).
import { makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInOutCubic, waitFor } from '@motion-canvas/core';
import { C, FONT, TAG, VERB } from '../theme';
// @ts-ignore plain JS module
import { children, TREES } from '../today.mjs';

const rows = (g: any) => {
  const r = g.rules[0];
  const does = r.do.map((d: any) => (d.verb === 'activate' ? 'activate' : d.to === 'lifespan' ? `−${-d.amount} year for each` : `add ${d.amount}`));
  return [g.tags[0], `${g.lifespan} years`, r.when.every ? `every ${r.when.every}` : 'on planted', r.reach.roots ? 'joined trees' : `range ${r.reach.range}`,
    r.filter ? `tags ${r.filter.tags.join(', ')}` : 'any tree', does[0], does[1] ?? '', does[2] ?? ''];
};
const PARTS = ['group', 'life', 'when', 'where', 'whom', 'ability 1', 'ability 2', 'its price'];

export default makeScene2D(function* (view) {
  const [oakBody, aspenBody] = children('Oak', 'Aspen');
  view.add(<Txt text={'Oak × Aspen'} x={-600} y={-310} offset={[-1, 0]} fontFamily={FONT.display} fontWeight={700} fontSize={44} fill={C.ink} />);
  const X = { part: -500, oak: -250, aspen: 60, child: 430 };
  const Y = (i: number) => -175 + i * 56;
  const head = (t: string, x: number, c: string) => { const h = new Txt({ text: t, x, y: -240, fontFamily: FONT.body, fontWeight: 700, fontSize: 28, fill: c }); view.add(h); return h; };
  head('Oak', X.oak, TAG.broadleaf); head('Aspen', X.aspen, TAG.pioneer);
  const childHead = head('Child', X.child, C.ink);
  PARTS.forEach((p, i) => view.add(<Txt text={p} x={X.part} y={Y(i)} fontFamily={FONT.body} fontSize={22} fill={C.muted} />));
  const cell = (text: string, x: number, i: number) => {
    const r = new Rect({ x, y: Y(i), width: 270, height: 46, radius: 10, fill: C.panel, stroke: C.line, lineWidth: 2, opacity: text ? 1 : 0 });
    r.add(new Txt({ text, fontFamily: FONT.body, fontSize: 20, fill: C.ink }));
    view.add(r); return r;
  };
  const oak = rows(TREES.Oak).map((t, i) => cell(t, X.oak, i));
  const aspen = rows(TREES.Aspen).map((t, i) => cell(t, X.aspen, i));
  const note = new Txt({ x: 0, y: 300, text: '', width: 1150, textWrap: true, textAlign: 'center', fontFamily: FONT.body, fontSize: 26, fill: C.ink });
  view.add(note);
  yield* waitFor(1.2);

  // body = the parent the coin picked, other = the one whose ability joins.
  const make = function* (child: any, body: Rect[], other: Rect[], name: string) {
    const made = rows(child.genome);
    note.text(`The coin picks the ${name}’s body: when, where, whom and life come from it, with its ability.`);
    yield* childHead.text(`Child, ${name} body`, 0.3);
    const fly = function* (from: Rect, i: number, text: string) {
      const copy = from.clone(); view.add(copy);
      copy.childAs<Txt>(0).text(text);
      yield* all(copy.x(X.child, 0.45, easeInOutCubic), copy.y(Y(i), 0.45, easeInOutCubic));
      return copy;
    };
    const out: Rect[] = [];
    for (const i of [1, 2, 3, 4, 5]) out.push(yield* fly(body[i], i, made[i]));
    yield* waitFor(0.6);
    note.text(`The other parent’s ability joins, at starting size: ${made[6]}.`);
    const joined = yield* fly(other[5], 6, made[6]);
    yield* joined.stroke(VERB.add, 0.3);
    out.push(joined);
    if (made[7]) {
      note.text('This child wakes others on a timer, so each tree it wakes pays a year, as with a Walnut.');
      out.push(yield* fly(joined, 7, made[7]));
      yield* out[out.length - 1].stroke(VERB.change, 0.3);
    }
    const group = cell(made[0], X.child, 0);
    group.fill(TAG[made[0]]); group.childAs<Txt>(0).fill('#fff');
    out.push(group);
    yield* waitFor(2.2);
    return out;
  };

  const first = yield* make(oakBody, oak, aspen, 'Oak');
  yield* all(...first.map((r) => r.opacity(0, 0.3)));
  first.forEach((r) => r.remove());
  yield* make(aspenBody, aspen, oak, 'Aspen');
  note.text('Then each number rolls once: 1 in 10 a step up, 1 in 10 a step down, else it stays.');
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
