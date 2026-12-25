// The main road to a chain of 4, and what happens to it when Elder leaves the set. Then 100 games as 100 dots.
import { makeScene2D, Circle, Line, Node, Txt } from '@motion-canvas/2d';
import { all, easeInOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { leave, pop, pulse, tree } from '../kit';
import { C, FONT, PART, TAG, VERB } from '../theme';
import data from '../research.json';

export default makeScene2D(function* (view) {
  const txt = (parent: Node, text: string, x: number, y: number, size = 24, fill = C.ink, weight = 400) => {
    const t = new Txt({ text, x, y, fontSize: size, fill, fontWeight: weight, fontFamily: FONT.body, textAlign: 'center' });
    parent.add(t); return t;
  };
  const road = new Node({});
  view.add(road);
  const xs = [-390, -130, 130, 390];
  const title = txt(view, 'Today', 0, -290, 40, C.ink, 700);
  const place = (n: Node, i: number) => { n.position([xs[i], -40]); n.scale(1.5); road.add(n); return n; };
  const nodes = ['Aspen', 'Fig', 'Rowan', 'Elder'].map((n, i) => place(tree(n), i));
  const does = ['hears the\nplanting', 'kills its\nhost', 'clears the\ndead tree', 'hears the\nclearing'];
  const subs = does.map((d, i) => txt(road, d, xs[i], 80, 26, C.muted));
  const seed = new Circle({ size: 40, fill: C.ink, position: [-560, -40], opacity: 0 });
  road.add(seed);

  const run = function* (upTo: number) {
    const marks: Node[] = [seed];
    seed.position([-560, -40]); seed.scale(1);
    yield* all(seed.opacity(1, 0.2), seed.position([-500, -40], 0.3));
    for (let i = 0; i < upTo; i++) {
      const from = i === 0 ? new Vector2(-480, -40) : new Vector2(xs[i - 1] + 62, -40);
      const l = new Line({ points: [from, [xs[i] - 62, -40]], stroke: C.ink, lineWidth: 7, endArrow: true, arrowSize: 14, end: 0 });
      road.add(l); marks.push(l);
      yield* l.end(1, 0.35);
      const n = txt(road, String(i + 1), xs[i], -160, 56, C.ink, 800);
      marks.push(n);
      yield* all(pulse(nodes[i]), pop(n));
      nodes[i].scale(1.5);
    }
    return marks;
  };

  const first = yield* run(4);
  yield* waitFor(1.6);
  yield* all(...first.slice(1).map((m) => m.opacity(0, 0.3)), seed.opacity(0, 0.3));
  first.slice(1).forEach((m) => m.remove());

  // Elder is swapped for a tree that hears a planting, not a clearing.
  yield* title.text('With the winning swaps', 0.3);
  yield* all(nodes[3].position.y(-420, 0.6, easeInOutCubic), nodes[3].opacity(0, 0.6), subs[3].opacity(0, 0.3));
  const maple = place(tree('Maple', TAG.broadleaf, PART.select), 3);
  nodes[3] = maple;
  maple.position.y(220); maple.opacity(0);
  yield* all(maple.position.y(-40, 0.6, easeInOutCubic), maple.opacity(1, 0.3));
  maple.scale(1.5);
  subs[3].text('hears only\na planting');
  yield* subs[3].opacity(1, 0.3);
  yield* run(3);
  const stop = new Line({ points: [[xs[2] + 62, -40], [xs[3] - 62, -40]], stroke: VERB.change, lineWidth: 7, lineDash: [14, 12], end: 0 });
  road.add(stop);
  yield* stop.end(1, 0.4);
  yield* all(pop(txt(road, '✕', (xs[2] + xs[3]) / 2, -40, 70, VERB.change, 800)), pop(txt(road, 'stops at 3', xs[3], -160, 40, VERB.change, 800)));
  yield* waitFor(2);

  // 100 games, one dot each: filled when the game ever reached a chain of 4.
  yield* leave(road, 0.4);
  const [today, after] = data.long.withFour;
  title.text('Games that ever reach a chain of 4');
  const dots = Array.from({ length: data.long.games }, (_, i) => {
    const d = new Circle({ x: -209 + (i % 10) * 38, y: -200 + Math.floor(i / 10) * 38, size: 30, fill: C.ground, stroke: C.muted, lineWidth: 2 });
    view.add(d); return d;
  });
  const big = txt(view, '0', -420, -30, 110, C.ink, 800);
  txt(view, 'of 100 games', -420, 50, 30, C.muted);
  const who = txt(view, 'today', 420, -62, 46, C.ink, 700);
  txt(view, 'bot that plants\nno bred seed', 420, 62, 28, C.muted);
  yield* all(sequence(0.012, ...dots.slice(0, today).map((d) => all(d.fill(C.ink, 0.2), d.stroke(C.ink, 0.2)))), big.text(String(today), 1.1));
  yield* waitFor(2);
  who.text('with the\nwinning swaps'); who.fill(VERB.change);
  yield* all(sequence(0.012, ...dots.slice(after, today).reverse().map((d) => all(d.fill(C.ground, 0.2), d.stroke(VERB.change, 0.2)))), big.text(String(after), 1.1), big.fill(VERB.change, 1.1));
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
