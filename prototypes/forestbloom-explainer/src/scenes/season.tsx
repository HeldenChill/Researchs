// Hero: season 1 of the paper hand-play (05), with its real numbers.
import { makeScene2D, Node } from '@motion-canvas/2d';
import { all, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, counter, float, link, pop, pulse, snag, tree, leave } from '../kit';
import { C, VERB } from '../theme';

export default makeScene2D(function* (view) {
  const board = new Board(6, 6, new Vector2(330, 30), view);
  board.labels();
  const layer = new Node({ position: board.origin });
  view.add(layer);
  const cap = new Caption(view);
  const vit = counter(view, -470, 280, 'Vitality');
  const P = (name: string, x: number, y: number) => { const n = tree(name); n.position(board.at(x, y)); layer.add(n); return n; };

  yield* cap.say('One season in the forest', 'Seven trees already stand. You hold Birch, Oak and Willow, and you plant one tree each season.');
  const W = P('Willow', 2, 1), O = P('Oak', 2, 2), B = P('Birch', 1, 2), A = P('Aspen', 3, 2), A2 = P('Aspen', 3, 3), L = P('Linden', 2, 3), R = P('Rowan', 1, 3);
  for (const n of [W, O, B, A, A2, L, R]) n.scale(0);
  yield* sequence(0.1, ...[W, O, B, A, A2, L, R].map((n) => pop(n)));
  yield* waitFor(1.2);

  yield* cap.say('Plant a Birch at d2', 'Birch boosts the trees next to it. Oak now has two Birches beside it, so its Vitality is doubled.');
  const B2 = P('Birch', 3, 1); B2.scale(0);
  yield* pop(B2, 0.4);
  yield* all(link(layer, B.position(), O.position(), VERB.boost), link(layer, B2.position(), O.position(), VERB.boost));
  yield* link(layer, W.position(), O.position(), VERB.modify);
  yield* waitFor(0.6);

  yield* cap.say('Oak fires', 'Willow made Oak fire every season. Oak adds 10 for each broadleaf tree next to it: 6 trees, times 2, is 120.');
  yield* pulse(O);
  yield* all(float(layer, '+120', O.position(), VERB.add), vit.text('120', 0.4));
  yield* waitFor(0.6);

  yield* cap.say('Aspen wakes its roots', 'Aspen fires and calls every tree joined to it by touching roots. Oak answers and fires a second time.');
  yield* pulse(A);
  yield* all(...[O, A2, L, R].map((t) => link(layer, A.position(), t.position(), VERB.activate)));
  yield* pulse(O);
  yield* all(float(layer, '+120', O.position(), VERB.add), vit.text('240', 0.4));
  yield* waitFor(0.6);

  yield* cap.say('Linden makes a seedling', 'Linden pairs with the flowering Rowan next to it. Their child takes each part from one parent.');
  yield* pulse(L);
  yield* link(layer, L.position(), R.position(), VERB.change);
  const seed = tree('Seed', '#9C7C9A'); seed.position(L.position()); seed.scale(0.4); layer.add(seed);
  yield* all(seed.position(new Vector2(-780, 250).sub(board.origin), 0.8), seed.opacity(0, 0.8));
  seed.remove();
  yield* waitFor(0.4);

  yield* cap.say('The season ends', 'Every tree ages. The old Birch reaches its lifespan of 4 and becomes a snag, which blocks its cell.');
  yield* leave(B, 0.3);
  const s = snag(); s.position(board.at(1, 2)); layer.add(s);
  yield* pop(s);
  yield* waitFor(2.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
