// Shared drawing pieces for every scene: word chips, the tile board, pieces and effects.
import { Circle, Layout, Line, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInCubic, easeOutBack, easeOutCubic, sequence, Vector2, waitFor } from '@motion-canvas/core';
import { C, FONT } from './theme';

export type Terrain = 'g' | 's' | 'o' | 'h'; // ground, sand, ocean, shore

const TERRAIN: Record<Terrain, string> = { g: C.ground, s: C.sand, o: C.ocean, h: C.shore };

// A word chip: the visual unit for one primitive. New Pass 3 words get a dashed border.
export function Chip(props: { text: string; colour: string; fresh?: boolean; size?: number; refx?: any; x?: number; y?: number; opacity?: number }) {
  const s = props.size ?? 26;
  return (
    <Rect ref={props.refx} x={props.x ?? 0} y={props.y ?? 0} opacity={props.opacity ?? 1}
      layout padding={[s * 0.32, s * 0.6]} radius={s * 0.45}
      fill={props.fresh ? C.panel : props.colour} stroke={props.colour} lineWidth={props.fresh ? 3 : 0}
      lineDash={props.fresh ? [8, 6] : []}>
      <Txt text={props.text} fontFamily={FONT.mono} fontSize={s} fontWeight={600}
        fill={props.fresh ? props.colour : '#FFFFFF'} />
    </Rect>
  ) as Rect;
}

export function Label(props: { text: string; x?: number; y?: number; size?: number; fill?: string; weight?: number; family?: string; refx?: any; opacity?: number; align?: 'left' | 'center' | 'right'; width?: number }) {
  return (
    <Txt ref={props.refx} text={props.text} x={props.x ?? 0} y={props.y ?? 0} fontSize={props.size ?? 28}
      fill={props.fill ?? C.ink} fontWeight={props.weight ?? 500} fontFamily={props.family ?? FONT.body}
      opacity={props.opacity ?? 1} textAlign={props.align ?? 'center'} width={props.width} textWrap={!!props.width} />
  ) as Txt;
}

// Board: a grid of terrain tiles. Coordinates (col, row) map to canvas points.
export class Board {
  root: Node;
  cell: number;
  cols: number;
  rows: number;
  tiles: Rect[][] = [];
  constructor(public map: string[], cell = 84, origin = new Vector2(0, 0)) {
    this.cell = cell;
    this.rows = map.length;
    this.cols = map[0].length;
    this.root = (<Node position={origin} />) as Node;
    for (let r = 0; r < this.rows; r++) {
      this.tiles[r] = [];
      for (let c = 0; c < this.cols; c++) {
        const t = (map[r][c] as Terrain) ?? 'g';
        const tile = (
          <Rect size={cell - 6} radius={10} fill={TERRAIN[t]} position={this.at(c, r)} stroke={C.ink} lineWidth={0} />
        ) as Rect;
        this.tiles[r][c] = tile;
        this.root.add(tile);
      }
    }
  }
  at(c: number, r: number) {
    return new Vector2((c - (this.cols - 1) / 2) * this.cell, (r - (this.rows - 1) / 2) * this.cell);
  }
  tile(c: number, r: number) { return this.tiles[r][c]; }
}

// A piece on a tile: a rounded square with a short name.
export function Piece(props: { name: string; colour: string; position: Vector2; size: number; refx?: any; scale?: number }) {
  return (
    <Rect ref={props.refx} position={props.position} size={props.size - 18} radius={14} fill={props.colour}
      scale={props.scale ?? 1} shadowColor={'#18303A40'} shadowBlur={8} shadowOffsetY={3}>
      <Txt text={props.name} fontFamily={FONT.body} fontSize={props.size * 0.19 * Math.min(1, 7 / Math.max(...props.name.split(' ').map((w) => w.length)))} fontWeight={700} fill={'#FFFFFF'}
        textAlign={'center'} width={props.size - 24} textWrap />
    </Rect>
  ) as Rect;
}

export function* pop(n: Node, d = 0.35) {
  n.scale(0);
  n.opacity(1);
  yield* n.scale(1, d, easeOutBack);
}

export function* rise(n: Node, d = 0.4, dy = 24) {
  const y = n.y();
  n.y(y + dy);
  n.opacity(0);
  yield* all(n.y(y, d, easeOutCubic), n.opacity(1, d, easeOutCubic));
}

export function* leave(n: Node, d = 0.25) {
  yield* all(n.opacity(0, d, easeInCubic), n.scale(0.85, d, easeInCubic));
}

// A score or effect number that floats up from a point and fades.
export function* floatText(parent: Node, text: string, at: Vector2, colour = C.score, size = 34) {
  const t = createRef<Txt>();
  parent.add(<Txt ref={t} text={text} position={at} fontFamily={FONT.display} fontWeight={800} fontSize={size} fill={colour} opacity={0} />);
  yield* all(t().opacity(1, 0.15), t().y(at.y - 54, 0.9, easeOutCubic));
  yield* t().opacity(0, 0.3);
  t().remove();
}

// A ring that marks a reach area around a tile.
export function ReachBox(props: { refx: any; position: Vector2; w: number; h: number; colour?: string }) {
  return (
    <Rect ref={props.refx} position={props.position} size={[props.w, props.h]} radius={16} lineWidth={5}
      stroke={props.colour ?? C.select} lineDash={[14, 8]} fill={(props.colour ?? C.select) + '18'} opacity={0} />
  ) as Rect;
}

// A pulse travelling from a to b along a straight line, used for signals and activation.
export function* zap(parent: Node, a: Vector2, b: Vector2, colour: string, d = 0.5) {
  const l = createRef<Line>();
  const dot = createRef<Circle>();
  parent.add(<Line ref={l} points={[a, b]} stroke={colour} lineWidth={6} end={0} lineCap={'round'} />);
  parent.add(<Circle ref={dot} size={22} fill={colour} position={a} />);
  yield* all(l().end(1, d, easeOutCubic), dot().position(b, d, easeOutCubic));
  yield* all(l().opacity(0, 0.3), dot().scale(2.2, 0.3), dot().opacity(0, 0.3));
  l().remove();
  dot().remove();
}

export function* stagger(items: Node[], each: (n: Node) => any, gap = 0.08) {
  yield* sequence(gap, ...items.map((n) => each(n)));
}

export { Layout, waitFor };
