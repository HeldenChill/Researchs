// FBG-14: breeding is a board rule. Problem first (only Linden could breed), then age gate, cooldown, once per season, Linden's forced breed.
import { makeScene2D, Node, Txt } from '@motion-canvas/2d';
import { all, Vector2, waitFor } from '@motion-canvas/core';
import { Board, Caption, float, leave, link, pop, tree } from '../kit';
import { C, FONT, TAG, VERB } from '../theme';

export default makeScene2D(function* (view) {
  const cap = new Caption(view);
  const board = new Board(5, 4, new Vector2(370, 40), view);
  const layer = new Node({ position: board.origin }); view.add(layer);
  const P = (n: string, x: number, y: number) => { const t = tree(n); t.position(board.at(x, y)); t.scale(0); layer.add(t); return t; };
  // A small label under a tree: age / breedAge, or cooldown.
  const tag = (t: Node, text: string, colour = C.ink, dy = -54) => {
    const l = new Txt({ text, position: t.position().add(new Vector2(0, dy)), fontFamily: FONT.body, fontWeight: 700, fontSize: 16, fill: colour });
    layer.add(l); return l;
  };

  // 1. The problem.
  yield* cap.say('Before: only Linden bred', 'Only Linden had “create child”, and its partner had to be flowering. Seven of nine trees never passed on a single part.');
  const names = ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Fig', 'Yew', 'Alder'];
  const row = names.map((n, i) => P(n, i % 5, Math.floor(i / 5) + 1));
  yield* all(...row.map((t) => pop(t)));
  yield* all(...row.filter((_, i) => i !== 3 && i !== 4).map((t) => t.opacity(0.25, 0.5)));
  yield* waitFor(2);
  yield* all(...row.map((t) => leave(t)));

  // 2. The board rule: neighbours, both older than their own breedAge.
  yield* cap.say('Now: any two neighbours', 'Each tree has a breedAge. Two trees next to each other breed at season end when both are older than their own breedAge. Oak: 6.');
  const a = P('Oak', 1, 1), b = P('Oak', 2, 1);
  yield* all(pop(a), pop(b));
  const la = tag(a, 'age 5 / 6'), lb = tag(b, 'age 5 / 6');
  yield* waitFor(1);
  for (const age of [6, 7]) {
    yield* all(la.text(`age ${age} / 6`, 0.3), lb.text(`age ${age} / 6`, 0.3));
    yield* waitFor(0.6);
  }
  yield* all(la.fill(VERB.add, 0.2), lb.fill(VERB.add, 0.2));
  yield* link(layer, a.position(), b.position(), VERB.change);
  const c1 = P('Oak', 3, 1); c1.opacity(0.85);
  yield* all(pop(c1), float(layer, 'child', board.at(3, 1), VERB.change));

  // 3. Cooldown and once per season.
  yield* cap.say('Then a rest', 'Both parents wait breedCooldown (3 seasons) before they can breed again. A tree breeds at most once a season; the oldest pair goes first.');
  yield* all(la.text('rest 3', 0.3), lb.text('rest 3', 0.3), la.fill(C.muted, 0.3), lb.fill(C.muted, 0.3));
  for (const n of [2, 1, 0]) { yield* waitFor(0.5); yield* all(la.text(n ? `rest ${n}` : 'ready', 0.25), lb.text(n ? `rest ${n}` : 'ready', 0.25)); }
  yield* waitFor(1.2);
  yield* all(leave(a), leave(b), leave(c1), leave(la), leave(lb));

  // 4. Linden forces a breed, at a price.
  yield* cap.say('Linden forces it', 'Linden’s “create child” now breeds with its oldest neighbour even when that tree is not ready. The price: both trees lose 1 season of life.');
  const lin = P('Linden', 1, 1), bir = P('Birch', 2, 1);
  yield* all(pop(lin), pop(bir));
  tag(bir, 'age 1 / 2', TAG.blight);
  const lLife = tag(lin, 'life 8', C.ink, 54), bLife = tag(bir, 'life 4', C.ink, 54);
  yield* waitFor(1.2);
  yield* link(layer, lin.position(), bir.position(), VERB.change);
  const c2 = P('Birch', 3, 1); c2.opacity(0.85);
  yield* all(pop(c2), float(layer, 'child', board.at(3, 1), VERB.change));
  yield* all(lLife.text('life 7', 0.3), bLife.text('life 3', 0.3), lLife.fill(VERB.change, 0.3), bLife.fill(VERB.change, 0.3),
    float(layer, '−1', lin.position(), VERB.change), float(layer, '−1', bir.position(), VERB.change));
  yield* cap.say('A risky shortcut', 'Linden speeds a line up but burns its own life and its partner’s. An old tree pushed this way can die the same season.', 3);
  yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
});
