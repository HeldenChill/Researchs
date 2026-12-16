// Strangler Fig: the right kill (old tree, clean snag, big reward) and the wrong kill (young tree, blight spreads).
import { makeScene2D, Node } from '@motion-canvas/2d';
import { all, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, counter, float, leave, link, pop, pulse, snag, tree } from '../kit';
import { TAG, VERB } from '../theme';

export default makeScene2D(function* (view) {
  const cap = new Caption(view);
  const board = new Board(5, 4, new Vector2(370, 40), view);
  const layer = new Node({ position: board.origin }); view.add(layer);
  const vit = counter(view, -470, 280, 'Vitality');
  const P = (n: string, x: number, y: number, label?: string) => { const t = tree(n); t.position(board.at(x, y)); t.scale(0); layer.add(t); return t; };

  yield* cap.say('The right kill', 'Strangler Fig kills one broadleaf tree next to it and scores 10 times its age. This Oak is 10 seasons old, close to its lifespan of 12.');
  const fig = P('Fig', 1, 1), old = P('Oak', 2, 1);
  yield* all(pop(fig), pop(old));
  yield* float(layer, 'age 10', old.position());
  yield* link(layer, fig.position(), old.position(), VERB.change);
  yield* leave(old);
  const s1 = snag(); s1.position(board.at(2, 1)); layer.add(s1); yield* pop(s1);
  yield* all(float(layer, '+100', fig.position(), VERB.add), vit.text('100', 0.4));
  yield* cap.say('A clean snag', 'An old victim leaves a normal snag. A Rowan can clear it later for more Vitality.', 1.6);
  yield* all(leave(fig), leave(s1)); vit.text('0');

  yield* cap.say('The wrong kill', 'This time the Oak is only 2 seasons old, inside a family of broadleaf trees. The reward is small: 20.');
  const fig2 = P('Fig', 0, 1), young = P('Oak', 1, 1);
  const kin = [P('Oak', 2, 1), P('Birch', 1, 2), P('Aspen', 2, 2), P('Willow', 2, 0)];
  const yew = P('Yew', 3, 1);
  yield* all(...[fig2, young, ...kin, yew].map((t) => pop(t)));
  yield* link(layer, fig2.position(), young.position(), VERB.change);
  yield* leave(young);
  const b0 = snag(true); b0.position(board.at(1, 1)); layer.add(b0); yield* pop(b0);
  yield* all(float(layer, '+20', fig2.position(), VERB.add), vit.text('20', 0.4));
  yield* cap.say('Blight spreads', 'A young victim leaves blight. At each season end, blight takes every living neighbour that shares a tag with it. Broadleaf falls; the conifer Yew does not.');
  for (const ring of [[fig2, kin[0], kin[1], kin[2], kin[3]]]) {
    for (const t of ring) yield* pulse(t);
    const spots = ring.map((t) => t.position());
    yield* all(...ring.map((t) => leave(t)));
    const blights = spots.map((p) => { const b = snag(true); b.position(p); layer.add(b); return b; });
    yield* all(...blights.map((b) => pop(b)));
  }
  yield* pulse(yew);
  yield* cap.say('Only a Rowan stops it', 'Rowan removes snags, blight included. Without one in reach, one wrong kill can wipe out a whole family of trees.', 2.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
