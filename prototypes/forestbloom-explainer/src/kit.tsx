// Shared pieces for every scene: a square board, tree tokens, floating numbers, links between trees.
import { Circle, Layout, Line, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeInCubic, easeOutBack, easeOutCubic, ThreadGenerator, Vector2, waitFor } from '@motion-canvas/core';
import { C, FONT, TAG, TREE } from './theme';

export const CELL = 84;

export class Board {
  root: Node;
  constructor(public cols: number, public rows: number, public origin: Vector2, parent: Node) {
    this.root = new Node({ position: origin });
    parent.add(this.root);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
      this.root.add(new Rect({ position: this.at(x, y), size: CELL - 6, radius: 12, fill: C.ground }));
  }
  at(x: number, y: number) { return new Vector2((x - (this.cols - 1) / 2) * CELL, (y - (this.rows - 1) / 2) * CELL); }
  // Column letters and row numbers, as in the paper hand-play.
  labels() {
    for (let x = 0; x < this.cols; x++) this.root.add(new Txt({ text: 'abcdefgh'[x], position: this.at(x, -0.72), fontSize: 20, fill: C.muted, fontFamily: FONT.body }));
    for (let y = 0; y < this.rows; y++) this.root.add(new Txt({ text: String(y + 1), position: this.at(-0.72, y), fontSize: 20, fill: C.muted, fontFamily: FONT.body }));
  }
}

// A tree token: coloured disc by first tag, name inside, optional ring for a second tag.
export function tree(name: string, colour?: string, ring?: string): Node {
  const t = TREE[name];
  const fill = colour ?? (t ? TAG[t.tag] : TAG.broadleaf);
  const n = new Node({});
  if (ring) n.add(new Circle({ size: CELL - 10, stroke: ring, lineWidth: 6 }));
  n.add(new Circle({ size: CELL - 22, fill }));
  const label = t ? t.short : name;
  n.add(new Txt({ text: label, fontSize: label.length > 6 ? 15 : 18, fontWeight: 700, fill: '#fff', fontFamily: FONT.body }));
  return n;
}

export function snag(blight = false): Node {
  const n = new Node({});
  n.add(new Rect({ size: CELL - 26, radius: 6, fill: blight ? TAG.blight : TAG.deadwood, rotation: 45 }));
  n.add(new Txt({ text: blight ? 'blight' : 'dead', fontSize: 14, fontWeight: 700, fill: '#fff', fontFamily: FONT.body }));
  return n;
}

export function* pop(n: Node, d = 0.3): ThreadGenerator { n.scale(0); yield* n.scale(1, d, easeOutBack); }
export function* leave(n: Node, d = 0.25): ThreadGenerator { yield* all(n.scale(0, d, easeInCubic), n.opacity(0, d)); n.remove(); }
export function* pulse(n: Node): ThreadGenerator { yield* n.scale(1.15, 0.15, easeOutCubic).to(1, 0.2); }

// A number rising from a point and fading.
export function* float(parent: Node, text: string, at: Vector2, colour = C.ink): ThreadGenerator {
  const t = new Txt({ text, position: at, fontSize: 28, fontWeight: 800, fill: colour, fontFamily: FONT.body, opacity: 0 });
  parent.add(t);
  yield* all(t.opacity(1, 0.15), t.position.y(at.y - 50, 0.7, easeOutCubic));
  yield* t.opacity(0, 0.25);
  t.remove();
}

// A link drawn from one point to another, then faded.
export function* link(parent: Node, from: Vector2, to: Vector2, colour: string): ThreadGenerator {
  const l = new Line({ points: [from, to], stroke: colour, lineWidth: 6, lineCap: 'round', end: 0, endArrow: true, arrowSize: 12 });
  parent.add(l);
  yield* l.end(1, 0.35, easeOutCubic);
  yield* waitFor(0.15);
  yield* l.opacity(0, 0.3);
  l.remove();
}

// A caption block on the left of the canvas: title and body, replaced in place.
export class Caption {
  title: Txt; body: Txt;
  constructor(parent: Node, x = -600, y = -250, width = 460) {
    this.title = new Txt({ x, y, offset: [-1, -1], fontFamily: FONT.display, fontWeight: 700, fontSize: 40, fill: C.ink, text: '', width, textWrap: true });
    this.body = new Txt({ x, y: y + 110, offset: [-1, -1], fontFamily: FONT.body, fontSize: 25, lineHeight: 36, fill: C.ink, text: '', width, textWrap: true });
    parent.add(this.title); parent.add(this.body);
  }
  *say(title: string, body: string, hold = 0.2): ThreadGenerator {
    yield* all(this.title.opacity(0, 0.15), this.body.opacity(0, 0.15));
    this.title.text(title); this.body.text(body);
    const bodyY = -250 + this.title.height() + 28; // body sits under the title, one or two lines
    this.title.y(-250 + 10); this.body.y(bodyY + 10);
    yield* all(this.title.opacity(1, 0.3), this.title.y(-250, 0.3, easeOutCubic), this.body.opacity(1, 0.35), this.body.y(bodyY, 0.35, easeOutCubic));
    yield* waitFor(hold);
  }
}

export function counter(parent: Node, x: number, y: number, label: string): Txt {
  const box = new Layout({ x, y, layout: true, direction: 'row', gap: 14, alignItems: 'center' });
  box.add(new Txt({ text: label, fontFamily: FONT.body, fontSize: 24, fill: C.muted }));
  const v = new Txt({ text: '0', fontFamily: FONT.display, fontWeight: 700, fontSize: 44, fill: C.ink });
  box.add(v);
  parent.add(box);
  return v;
}
