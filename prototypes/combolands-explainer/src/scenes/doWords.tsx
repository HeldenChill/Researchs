// The five Do words, one short story each on a small board.
import { makeScene2D, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, easeOutBack, easeOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { C, FONT, GUILD, VERB } from '../theme';
import { Board, Chip, floatText, leave, Piece, pop, ReachBox, rise, zap } from '../kit';

type Story = (ctx: { view: Node; board: Board; layer: Node; caption: (t: string) => any; counter: Txt }) => any;

const CELL = 92;
const ORIGIN = new Vector2(250, 30);

function scene(title: string, sentence: [string, string][], map: string[], story: Story) {
  return makeScene2D(function* (view) {
    const head = createRef<Txt>();
    view.add(<Txt ref={head} text={title} x={-600} offsetX={-1} y={-290} fontFamily={FONT.display} fontWeight={800} fontSize={64} fill={VERB[title]} opacity={0} />);
    const row = (<Rect layout direction={'column'} gap={10} alignItems={'start'} x={-600} offsetX={-1} offsetY={-1} y={-220} />) as Rect;
    const chips = sentence.map(([t, c]) => { const k = Chip({ text: t, colour: c, size: 22 }); k.opacity(0); row.add(k); return k; });
    view.add(row);
    const cap = createRef<Txt>();
    view.add(<Txt ref={cap} text={''} x={-600} offsetX={-1} y={230} width={520} textWrap fontFamily={FONT.body} fontSize={27} lineHeight={38} fill={C.ink} />);
    const counter = createRef<Txt>();
    view.add(<Txt ref={counter} text={''} x={600} offsetX={1} y={-290} fontFamily={FONT.mono} fontWeight={600} fontSize={30} fill={C.ink} />);
    const board = new Board(map, CELL, ORIGIN);
    board.root.opacity(0);
    view.add(board.root);
    const layer = (<Node position={ORIGIN} />) as Node;
    view.add(layer);

    yield* all(rise(head(), 0.4), board.root.opacity(1, 0.5));
    yield* sequence(0.12, ...chips.map((c) => rise(c, 0.35, 14)));
    yield* story({ view, board, layer, counter: counter(), caption: (t: string) => cap().text(t, 0.4) });
    yield* waitFor(2.4);
    yield* all(head().opacity(0, 0.3), row.opacity(0, 0.3), cap().opacity(0, 0.3), board.root.opacity(0, 0.3), layer.opacity(0, 0.3), counter().opacity(0, 0.3));
  });
}

const MAP5 = ['gggggg', 'gggggg', 'gggggg', 'gggggg'];

export const add = scene('add', [['every 4 weeks', C.when], ['range 2, tags Husbandry', C.select], ['add +40 per target', VERB.add]], MAP5,
  function* ({ board, layer, caption, counter }) {
    const P = (c: number, r: number, n: string, col: string) => { const p = Piece({ name: n, colour: col, position: board.at(c, r), size: CELL }); layer.add(p); return p; };
    const ranch = P(2, 1, 'Ranch', GUILD.Agricultural);
    const pens = [P(0, 1, 'Pig Pen', '#B07A5A'), P(3, 3, 'Coop', '#B07A5A'), P(4, 0, 'Pig Pen', '#B07A5A')];
    const far = P(5, 3, 'Coop', '#B07A5A');
    [ranch, ...pens, far].forEach((p) => p.scale(0));
    yield* sequence(0.1, ...[ranch, ...pens, far].map((p) => pop(p)));
    counter.text('score 0');
    yield* caption('Every 4 weeks the Ranch counts Husbandry in range 2.');
    const box = createRef<Rect>();
    layer.add(<ReachBox refx={box} position={board.at(2, 1.5)} w={CELL * 5 - 4} h={CELL * 4 - 4} />);
    yield* box().opacity(1, 0.4);
    yield* far.opacity(0.35, 0.3);
    yield* caption('Three targets inside the reach. The Coop at the corner is 3 tiles away, so it is out.');
    yield* waitFor(0.6);
    for (let i = 0; i < pens.length; i++) {
      yield* all(pens[i].scale(1.15, 0.15).to(1, 0.2), floatText(layer, '+40', pens[i].position()), counter.text(`score ${(i + 1) * 40}`, 0.2));
    }
    yield* caption('add puts the number into a counter. Score is one counter; gold, votes and potions are others.');
    yield* box().opacity(0, 0.3);
  });

export const boost = scene('boost', [['always (passive)', C.when], ['tiles enclosed by Walls', C.select], ['boost +3 Mult', VERB.boost]],
  ['ggggg', 'ggggg', 'ggggg', 'ggggg'],
  function* ({ board, layer, caption }) {
    const walls: Rect[] = [];
    for (const [c, r] of [[1, 0], [2, 0], [3, 0], [1, 1], [3, 1], [1, 2], [2, 2], [3, 2]]) {
      const w = (<Rect position={board.at(c, r)} size={CELL - 30} radius={6} fill={'#6B7A80'} scale={0} />) as Rect;
      walls.push(w); layer.add(w);
    }
    const inner = Piece({ name: 'Quarry', colour: GUILD.Industrial, position: board.at(2, 1), size: CELL });
    inner.scale(0); layer.add(inner);
    const outer = Piece({ name: 'Mine', colour: GUILD.Industrial, position: board.at(0, 3), size: CELL });
    outer.scale(0); layer.add(outer);
    yield* pop(inner); yield* pop(outer);
    yield* caption('A ring of Walls, no diagonal gaps.');
    yield* sequence(0.07, ...walls.map((w) => w.scale(1, 0.3, easeOutBack)));
    const badge = createRef<Rect>();
    layer.add(
      <Rect ref={badge} layout padding={[4, 10]} radius={12} fill={VERB.boost} position={board.at(2, 1).add(new Vector2(30, -34))} scale={0}>
        <Txt text={'×1'} fontFamily={FONT.mono} fontWeight={700} fontSize={24} fill={'#fff'} />
      </Rect>,
    );
    yield* badge().scale(1, 0.3, easeOutBack);
    yield* caption('Mult multiplies what a building scores. The enclosed Quarry starts at ×1.');
    yield* waitFor(0.6);
    yield* all(...walls.map((w) => w.fill(VERB.boost, 0.3).to('#6B7A80', 0.5)), (badge().children()[0] as Txt).text('×4', 0.4), badge().scale(1.35, 0.3).to(1, 0.3));
    yield* caption('boost adds +3, so the Quarry now scores ×4. The Mine outside gets nothing.');
    yield* floatText(layer, '40 × 4', board.at(2, 1));
  });

export const change = scene('change', [['create', VERB.change], ['remove', VERB.change], ['transform', VERB.change]],
  ['ggggg', 'ggggg', 'ggggg', 'ggggg'],
  function* ({ board, layer, caption }) {
    const yard = Piece({ name: 'Lumber yard', colour: GUILD.Industrial, position: board.at(1, 1), size: CELL }); yard.scale(0); layer.add(yard);
    const forest = Piece({ name: 'Forest', colour: '#4F7A3A', position: board.at(0, 1), size: CELL }); forest.scale(0); layer.add(forest);
    yield* sequence(0.1, pop(forest), pop(yard));
    yield* caption('create: the Lumberyard puts a new Lumber on an empty adjacent tile.');
    const lumber = Piece({ name: 'Lumber', colour: '#9C7B4E', position: board.at(2, 1), size: CELL }); lumber.scale(0); layer.add(lumber);
    yield* yard.scale(1.12, 0.15).to(1, 0.2);
    yield* pop(lumber, 0.4);
    yield* waitFor(0.8);
    yield* caption('remove: a Sawmill takes the Lumber off the board.');
    const saw = Piece({ name: 'Sawmill', colour: GUILD.Industrial, position: board.at(3, 1), size: CELL }); saw.scale(0); layer.add(saw);
    yield* pop(saw);
    yield* saw.scale(1.12, 0.15).to(1, 0.2);
    yield* leave(lumber, 0.35);
    yield* waitFor(0.8);
    yield* caption('transform: a piece becomes another kind in place. A Wheat Field grows into its grown form.');
    const wheat = Piece({ name: 'Wheat (3 wk)', colour: '#A3B86A', position: board.at(2, 3), size: CELL }); wheat.scale(0); layer.add(wheat);
    yield* pop(wheat);
    yield* all(wheat.scale([1, 0], 0.2, easeInOutCubic));
    (wheat.children()[0] as Txt).text('Wheat grown');
    wheat.fill('#C9A227');
    yield* wheat.scale([1, 1], 0.25, easeOutBack);
    yield* caption('One verb, three operations, all on the same thing: what sits on a tile.');
  });

export const activate = scene('activate', [['on created, range 2', C.when], ['adjacent, can be activated', C.select], ['activate 1 random', VERB.activate]],
  ['ggggg', 'ggggg', 'ggggg', 'ggggg'],
  function* ({ board, layer, caption, counter }) {
    const harv = Piece({ name: 'Harvester', colour: GUILD.Agricultural, position: board.at(2, 1), size: CELL });
    const quarry = Piece({ name: 'Quarry', colour: GUILD.Industrial, position: board.at(3, 1), size: CELL });
    [harv, quarry].forEach((p) => { p.scale(0); layer.add(p); });
    yield* sequence(0.1, pop(harv), pop(quarry));
    counter.text('score 0');
    yield* caption('Something new is built 2 tiles from the Harvester.');
    const hut = Piece({ name: 'Hut', colour: GUILD.Civic, position: board.at(0, 2), size: CELL }); hut.scale(0); layer.add(hut);
    yield* pop(hut);
    yield* zap(layer, board.at(0, 2), board.at(2, 1), C.when, 0.45);
    yield* caption('The created signal reaches it. activate makes an adjacent building fire now, off its own timer.');
    yield* harv.scale(1.12, 0.15).to(1, 0.2);
    yield* zap(layer, board.at(2, 1), board.at(3, 1), VERB.activate, 0.4);
    yield* all(quarry.scale(1.15, 0.15).to(1, 0.2), floatText(layer, '+30', board.at(3, 1)), counter.text('score 30', 0.2));
    yield* caption('Chains are built from this verb: one fire causes the next.');
  });

export const modify = scene('modify', [['always (passive)', C.when], ['adjacent, tags Crop', C.select], ['modify wait −2', VERB.modify]],
  ['ggggg', 'ggggg', 'ggggg', 'ggggg'],
  function* ({ board, layer, caption }) {
    const res = Piece({ name: 'Reservoir', colour: GUILD.Agricultural, position: board.at(2, 1), size: CELL });
    const wheat = Piece({ name: 'Wheat Field', colour: '#A3B86A', position: board.at(3, 1), size: CELL });
    [wheat].forEach((p) => { p.scale(0); layer.add(p); });
    yield* pop(wheat);
    const timer = createRef<Txt>();
    layer.add(<Txt ref={timer} text={'grows in 3 weeks'} position={board.at(3, 1).add(new Vector2(0, 66))} fontFamily={FONT.mono} fontSize={22} fontWeight={600} fill={C.when} opacity={0} />);
    yield* timer().opacity(1, 0.3);
    yield* caption('The Wheat Field has its own rule: grow after 3 weeks.');
    yield* waitFor(0.8);
    res.scale(0); layer.add(res);
    yield* pop(res);
    yield* caption('modify does not score or move anything. It rewrites a number inside another rule.');
    yield* zap(layer, board.at(2, 1), board.at(3, 1), VERB.modify, 0.4);
    yield* all(timer().text('grows in 1 week', 0.5), timer().fill(VERB.modify, 0.4));
    yield* caption('Reach, timer, target count, guild, even the sign of a score: all rewritten by modify.');
  });
