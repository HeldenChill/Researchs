// Hero: one planting on a board of today's trees, played by the simulator (src/today.mjs). No score is typed here.
import { makeScene2D, Node, Txt } from '@motion-canvas/2d';
import { all, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, counter, float, leave, link, pop, pulse, snag, tree } from '../kit';
import { C, FONT, short, VERB } from '../theme';
// @ts-ignore plain JS module
import { chain } from '../today.mjs';

const round = (n: number) => Math.round(n * 10) / 10;

export default makeScene2D(function* (view) {
  const run = chain();
  const act = (name: string) => run.acts.find((a: any) => a.name === name);
  const points = (a: any) => round(a.base * a.own);

  const cap = new Caption(view);
  const origin = new Vector2(320, 0);
  const board = new Board(5, 3, origin, view);
  board.root.scale(1.35);
  const layer = new Node({ position: origin, scale: 1.35 });
  view.add(layer);
  const vit = counter(view, -470, 280, 'Vitality');
  const nodes = new Map<string, Node>();
  const put = (n: Node, x: number, y: number) => { n.position(board.at(x, y)); n.scale(0); layer.add(n); nodes.set(`${x},${y}`, n); return n; };
  const node = (x: number, y: number) => nodes.get(`${x},${y}`)!;
  const spot = (a: any) => board.at(a.x, a.y);
  const rise = (a: any) => float(layer, `+${points(a)}`, spot(a), VERB.add);

  for (const t of run.board) put(tree(short(t.name)), t.x, t.y);
  yield* cap.say('A corner of the forest', 'Nine trees stand. You hold an Oak.');
  yield* sequence(0.08, ...run.board.map((t: any) => pop(node(t.x, t.y))));
  yield* waitFor(1);

  const { x, y } = run.planted;
  yield* cap.say('Plant the Oak', 'The Aspen beside it hears the planting.');
  yield* pop(put(tree('Oak'), x, y), 0.4);
  const aspen = act('Aspen');
  yield* link(layer, board.at(x, y), spot(aspen), VERB.activate);

  yield* cap.say('Wave 1: the Aspen', 'It wakes every tree joined to it by touching trees.');
  const woken = run.acts.filter((a: any) => a.wave === 2);
  yield* pulse(node(aspen.x, aspen.y));
  yield* all(...woken.map((a: any) => link(layer, spot(aspen), spot(a), VERB.activate)));
  yield* waitFor(0.6);

  const fig = act('Strangler Fig'), linden = act('Linden');
  const [hx, hy] = fig.targets[0], [mx, my] = linden.targets[0];
  yield* cap.say('Wave 2: the woken act', 'The Fig takes the old Oak’s last 2 years. The Linden breeds with the Maple.');
  yield* all(...woken.map((a: any) => pulse(node(a.x, a.y))));
  yield* all(link(layer, spot(fig), board.at(hx, hy), VERB.change), link(layer, spot(linden), board.at(mx, my), VERB.change),
    ...woken.filter(points).map(rise));
  yield* leave(node(hx, hy));
  const dead = put(snag(), hx, hy);
  yield* pop(dead);
  const seed = tree('Seed', '#9C7C9A');
  seed.position(board.at(mx, my)); seed.scale(0.5); layer.add(seed);
  const store = board.at(mx, my).add(new Vector2(0, 110));
  layer.add(<Txt text={'to the seed store'} position={store.add(new Vector2(0, 34))} fontFamily={FONT.body} fontSize={16} fill={C.muted} />);
  yield* seed.position(store, 0.8);
  yield* waitFor(1);

  const rowan = act('Rowan'), cypress = act('Cypress');
  yield* cap.say('Wave 3: heard', 'The Rowan hears the death and clears the dead tree. The Cypress hears the birth.');
  yield* all(pulse(node(rowan.x, rowan.y)), pulse(node(cypress.x, cypress.y)));
  yield* all(link(layer, spot(rowan), board.at(hx, hy), VERB.change), link(layer, board.at(mx, my), spot(cypress), VERB.change));
  yield* all(leave(dead), rise(rowan), rise(cypress));
  yield* waitFor(1);

  const total = round(run.vitality);
  yield* cap.say('Points flow back', `The Fig multiplies the Rowan’s ${points(rowan)} by ${fig.own}. The Aspen multiplies all it woke, ${round(total / aspen.own)}, by ${aspen.own}.`);
  yield* all(link(layer, spot(rowan), spot(fig), VERB.boost), link(layer, spot(cypress), spot(linden), VERB.boost));
  yield* all(...woken.map((a: any) => link(layer, spot(a), spot(aspen), VERB.boost)));
  yield* all(pulse(node(aspen.x, aspen.y)), float(layer, `× ${aspen.own}`, spot(aspen), VERB.boost), vit.text(String(total), 0.8));
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
