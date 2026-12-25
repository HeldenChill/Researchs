// Strangler Fig: two years at a time from the oldest host, more points the older it is, and soil where it dies.
// Ages, points and life come from the simulator (src/today.mjs).
import { makeScene2D, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, CELL, counter, float, leave, link, pop, pulse, snag, tree } from '../kit';
import { C, FONT, short, VERB } from '../theme';
// @ts-ignore plain JS module
import { CFG, strangle, TREES } from '../today.mjs';

export default makeScene2D(function* (view) {
  const run = strangle();
  const [first, last] = run.acts;
  const [fig, oak, sequoia] = run.board;
  const takes = -TREES['Strangler Fig'].rules[0].do[0].amount;

  const cap = new Caption(view);
  const board = new Board(5, 4, new Vector2(330, 20), view);
  board.root.scale(1.2);
  const layer = new Node({ position: board.origin, scale: 1.2 });
  view.add(layer);
  const vit = counter(view, -460, 280, 'Fig’s points');
  const P = (t: any) => { const n = tree(short(t.name)); n.position(board.at(t.x, t.y)); n.scale(0); layer.add(n); return n; };
  const under = (t: any, text: string, dy: number) => {
    const l = new Txt({ text, position: board.at(t.x, t.y).add(new Vector2(0, dy)), fontFamily: FONT.body, fontWeight: 700, fontSize: 17, fill: C.ink });
    layer.add(l); return l;
  };

  yield* cap.say('The strangler', 'Every 2 years the Fig takes hold of the oldest broadleaf or conifer beside it. Here: the Oak, not the young Sequoia.');
  const nodes = [P(fig), P(oak), P(sequoia)];
  yield* all(...nodes.map((n) => pop(n)));
  const age = under(oak, `age ${oak.age}`, -52), life = under(oak, `life ${TREES.Oak.lifespan}`, 52);
  yield* waitFor(1.2);

  const squeeze = function* (a: any) {
    yield* age.text(`age ${a.age}`, 0.3);
    yield* all(pulse(nodes[0]), link(layer, board.at(fig.x, fig.y), board.at(oak.x, oak.y), VERB.change));
    yield* all(float(layer, `+${a.points}`, board.at(fig.x, fig.y), VERB.add), float(layer, `−${takes} years`, board.at(oak.x, oak.y), VERB.change),
      life.text(`life ${a.life}`, 0.4), life.fill(VERB.change, 0.4));
  };
  yield* cap.say(`Year ${first.year}`, `It scores 10 times the Oak’s age and takes ${takes} years of its life.`);
  yield* squeeze(first);
  yield* vit.text(String(first.points), 0.4);
  yield* waitFor(1.6);

  yield* cap.say(`Year ${last.year}: no year left`, `The Oak is ${last.age} and its life is now ${last.life}. It dies at once. No poison, no blight.`);
  yield* squeeze(last);
  yield* vit.text(String(first.points + last.points), 0.4);
  yield* all(leave(nodes[1]), age.opacity(0, 0.3), life.opacity(0, 0.3));
  const dead = snag();
  dead.position(board.at(oak.x, oak.y)); layer.add(dead);
  yield* pop(dead);
  yield* waitFor(1.4);

  const ground = new Rect({ position: board.at(oak.x, oak.y), size: CELL - 6, radius: 12, fill: C.soil, opacity: 0 });
  board.root.add(ground);
  const times = 1 + CFG.soilBonus * run.soil;
  yield* cap.say('The ground keeps it', `${run.soil} soil, 1 for each year the Oak lived. A tree planted here later has its points × ${times}.`);
  yield* all(ground.opacity(0.75, 0.6), leave(dead, 0.6));
  under(oak, `soil ${run.soil}`, 0).fill('#fff');
  yield* waitFor(3.5);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
