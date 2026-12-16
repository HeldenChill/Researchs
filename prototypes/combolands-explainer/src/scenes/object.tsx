// One scene per showcase object, built from its spec: sentence chips on the left, board story on the right.
import { makeScene2D, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, easeOutBack, easeOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { C, FONT } from '../theme';
import { Board, Chip, floatText, leave, Piece, pop, ReachBox, rise, zap } from '../kit';
import { chipColour, Showcase, zapColour } from '../objects';

const CELL = 88;

export function objectScene(spec: Showcase) {
  return makeScene2D(function* (view) {
    const origin = new Vector2(300, spec.offboard ? 90 : 40);
    const head = createRef<Txt>();
    view.add(<Txt ref={head} text={spec.name} x={-600} offsetX={-1} y={-300} fontFamily={FONT.display} fontWeight={800} fontSize={52} fill={C.ink} opacity={0} />);
    view.add(<Txt text={spec.group} x={-600} offsetX={-1} y={-252} fontFamily={FONT.body} fontSize={22} fill={C.muted} />);

    // Rule rows of chips.
    const ruleRows: Rect[] = [];
    const col = (<Rect layout direction={'column'} gap={14} alignItems={'start'} x={-600} offsetX={-1} offsetY={-1} y={-215} />) as Rect;
    spec.rules.forEach((rule) => {
      const row = (<Rect layout direction={'row'} wrap={'wrap'} gap={8} width={560} alignItems={'center'} opacity={0.35} />) as Rect;
      rule.forEach((c) => {
        const chip = Chip({ text: c.t, colour: chipColour(c), fresh: !!c.fresh, size: 19 });
        row.add(chip);
        if (c.fresh) row.add(<Txt text={c.fresh} fontFamily={FONT.mono} fontSize={15} fill={chipColour(c)} />);
      });
      ruleRows.push(row);
      col.add(row);
    });
    view.add(col);

    const cap = createRef<Txt>();
    view.add(<Txt ref={cap} text={''} x={-600} offsetX={-1} y={250} width={540} textWrap fontFamily={FONT.body} fontSize={24} lineHeight={34} fill={C.ink} />);
    const counter = createRef<Txt>();
    const week = createRef<Txt>();
    view.add(<Txt ref={counter} text={''} x={620} offsetX={1} y={-300} fontFamily={FONT.mono} fontWeight={700} fontSize={28} fill={C.ink} />);
    view.add(<Txt ref={week} text={''} x={620} offsetX={1} y={-262} fontFamily={FONT.mono} fontSize={24} fill={C.when} />);

    const board = new Board(spec.map, CELL, origin);
    board.root.opacity(0);
    view.add(board.root);
    const layer = (<Node position={origin} />) as Node;
    view.add(layer);

    // Council bench for off-board pieces.
    let benchAt = new Vector2(0, 0);
    if (spec.offboard) {
      const benchY = -(spec.map.length / 2) * CELL - 70;
      benchAt = new Vector2(0, benchY);
      layer.add(
        <Rect position={benchAt} size={[CELL * spec.map[0].length - 6, CELL - 6]} radius={14} fill={C.panel} stroke={C.thing} lineWidth={3} lineDash={[10, 6]}>
          <Txt text={'council (off board)'} x={-CELL * spec.map[0].length / 2 + 20} offsetX={-1} fontFamily={FONT.body} fontSize={20} fill={C.thing} />
        </Rect>,
      );
    }

    const pieces: Record<string, Rect> = {};
    const badges: Record<string, Txt> = {};
    const box = createRef<Rect>();
    const pos = (at: [number, number]) => (at[0] < 0 ? benchAt.add(new Vector2(CELL * 1.2, 0)) : board.at(at[0], at[1]));

    yield* all(rise(head(), 0.4), board.root.opacity(1, 0.5));
    yield* sequence(0.1, ...ruleRows.map((r) => rise(r, 0.35, 12)));
    yield* all(...ruleRows.map((r) => r.opacity(0.35, 0.3)));

    let lit = -1;
    for (const s of spec.steps) {
      switch (s.t) {
        case 'piece': {
          const p = Piece({ name: s.name, colour: s.colour, position: pos(s.at), size: CELL });
          p.scale(0);
          layer.add(p);
          pieces[s.id] = p;
          yield* pop(p, 0.3);
          break;
        }
        case 'cap':
          yield* cap().opacity(0, 0.15);
          cap().text(s.text);
          yield* cap().opacity(1, 0.3);
          yield* waitFor(Math.min(3.2, 0.9 + s.text.length * 0.025));
          break;
        case 'hl':
          if (lit >= 0) yield* ruleRows[lit].opacity(0.35, 0.2);
          lit = s.rule;
          yield* all(ruleRows[s.rule].opacity(1, 0.3), ruleRows[s.rule].scale(1.03, 0.2).to(1, 0.2));
          break;
        case 'reach': {
          const c = board.at(s.at[0], s.at[1]);
          box()?.remove();
          layer.add(<ReachBox refx={box} position={c} w={s.w * CELL - 4} h={s.h * CELL - 4} />);
          box().moveToBottom();
          yield* box().opacity(1, 0.35);
          break;
        }
        case 'unreach':
          if (box?.()) yield* box().opacity(0, 0.3);
          break;
        case 'dim':
          yield* all(...s.ids.map((id) => pieces[id].opacity(0.3, 0.3)));
          break;
        case 'undim':
          yield* all(...Object.values(pieces).map((p) => p.opacity(1, 0.3)));
          break;
        case 'float':
          yield* floatText(layer, s.text, pieces[s.id].position());
          break;
        case 'zap':
          yield* zap(layer, pieces[s.from].position(), pieces[s.to].position(), zapColour(s.k), 0.45);
          break;
        case 'remove':
          yield* leave(pieces[s.id], 0.3);
          break;
        case 'transform': {
          const p = pieces[s.id];
          yield* p.scale([1, 0], 0.18, easeInOutCubic);
          (p.children()[0] as Txt).text(s.name);
          p.fill(s.colour);
          yield* p.scale([1, 1], 0.25, easeOutBack);
          break;
        }
        case 'badge': {
          let b = badges[s.id];
          if (!b) {
            const r = (<Rect layout padding={[3, 9]} radius={10} fill={C.ink} position={pieces[s.id].position().add(new Vector2(0, -CELL / 2 - 4))} scale={0} />) as Rect;
            b = (<Txt text={s.text} fontFamily={FONT.mono} fontSize={18} fontWeight={700} fill={'#fff'} />) as Txt;
            r.add(b);
            layer.add(r);
            badges[s.id] = b;
            yield* r.scale(1, 0.3, easeOutBack);
          } else {
            yield* all(b.text(s.text, 0.3), (b.parent() as Rect).scale(1.25, 0.15).to(1, 0.2));
          }
          break;
        }
        case 'counter':
          yield* all(counter().text(s.text, 0.3), counter().scale(1.15, 0.15).to(1, 0.2));
          break;
        case 'week':
          yield* week().text(s.text, 0.2);
          yield* waitFor(0.2);
          break;
        case 'pulse':
          yield* pieces[s.id].scale(1.15, 0.15, easeOutCubic).to(1, 0.2);
          break;
        case 'wait':
          yield* waitFor(s.s);
          break;
      }
    }
    yield* waitFor(2.5);
    yield* all(...view.children().map((n) => n.opacity(0, 0.4)));
  });
}
