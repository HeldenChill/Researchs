// The price of a birth: both parents lose a tenth of their life, too old trees cannot pay, a Linden forces one.
// Who pays what comes from the simulator (src/today.mjs).
import { makeScene2D, Node, Txt } from '@motion-canvas/2d';
import { all, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, float, leave, link, pop, tree } from '../kit';
import { C, FONT, VERB } from '../theme';
// @ts-ignore plain JS module
import { births, TREES } from '../today.mjs';

export default makeScene2D(function* (view) {
  const { grown, tooOld, forced } = births();
  const cap = new Caption(view);
  const board = new Board(5, 4, new Vector2(330, 20), view);
  board.root.scale(1.2);
  const layer = new Node({ position: board.origin, scale: 1.2 });
  view.add(layer);
  const P = (n: string, x: number, y: number) => { const t = tree(n); t.position(board.at(x, y)); t.scale(0); layer.add(t); return t; };
  const tag = (t: Node, text: string, dy: number, colour = C.ink) => {
    const l = new Txt({ text, position: t.position().add(new Vector2(0, dy)), fontFamily: FONT.body, fontWeight: 700, fontSize: 17, fill: colour });
    layer.add(l); return l;
  };
  const whole = (name: string) => TREES[name].lifespan;
  const seed = () => float(layer, 'seed', board.at(3, 1), VERB.change);
  // Two trees side by side, then what each pays.
  const pair = function* (who: any[], after: () => any) {
    const nodes = [P(who[0].name, 1, 1), P(who[1].name, 2, 1)];
    yield* all(...nodes.map((n) => pop(n)));
    const lives = nodes.map((n, i) => tag(n, `life ${whole(who[i].name)}`, 52));
    const ages = nodes.map((n, i) => tag(n, `age ${who[i].age}`, -52));
    yield* waitFor(1);
    yield* after.call(null, nodes, lives);
    return [...nodes, ...lives, ...ages];
  };
  const pay = function* (nodes: Node[], lives: Txt[], paid: any[]) {
    yield* link(layer, nodes[0].position(), nodes[1].position(), VERB.change);
    yield* seed();
    yield* all(...paid.map((p, i) => lives[i].text(`life ${p.life}`, 0.4)), ...lives.map((l) => l.fill(VERB.change, 0.4)),
      ...paid.map((p, i) => float(layer, `−${p.years}`, nodes[i].position(), VERB.change)));
  };

  yield* cap.say('Side by side', 'Both are past their breed age. At year end they have a child, and each pays a tenth of its whole life.');
  const a = yield* pair(grown.paid, function* (nodes: Node[], lives: Txt[]) { yield* pay(nodes, lives, grown.paid); });
  yield* waitFor(1.8);
  yield* all(...a.map((n) => leave(n as Node)));

  const price = grown.paid[0].years;
  yield* cap.say('Too old', `A tenth of the Oak’s life is ${price} years. At age ${tooOld.age} paying would kill it, so no child comes.`);
  const b = yield* pair(tooOld.paid, function* (nodes: Node[]) { yield* float(layer, 'no child', board.at(1.5, 2.3), C.muted); });
  yield* waitFor(1.8);
  yield* all(...b.map((n) => leave(n as Node)));

  yield* cap.say('A Linden forces it', 'It breeds with its oldest neighbour, grown or not. Both still pay, so a young line spends its life early.');
  yield* pair(forced.paid, function* (nodes: Node[], lives: Txt[]) { yield* pay(nodes, lives, forced.paid); });
  yield* waitFor(3);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
