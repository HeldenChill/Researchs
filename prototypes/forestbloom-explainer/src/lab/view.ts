// Live board renderer: one world on one canvas, drawn every frame. Its clock can pause, step, speed up or rush.
import { C, FONT, TAG, VERB } from '../theme';
import { CellView, SIZE, Snap } from './engine';
import { Juice, JUICE } from './juice';

const easeInCubic = (p: number) => p ** 3;
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const easeOutBack = (p: number) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2;

const TAG_OF: Record<string, string> = { Rowan: 'flowering', Elder: 'flowering', Yew: 'conifer', Hawthorn: 'conifer' };
export const colourOf = (name: string) => TAG[TAG_OF[name] ?? 'broadleaf'];
const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(',')})`;
};

interface Token { kind: 'tree' | 'snag' | 'blight'; name: string; id: number; scale: number; glow: number }
interface Vis { soil: number; tok: Token | null; gone: Token[]; ring: number; ringColour: string }
type Draw = (g: CanvasRenderingContext2D, p: number) => void;
export type P = { x: number; y: number };

export class View {
  cells: Vis[] = [];
  now = 0; speed = 1; rush = false; paused = false;
  hover: P | null = null; hint: P | null = null;
  tags = new Map<string, { text: string; verb: string }>(); // badge that stays on a cell, e.g. a tree's multiplier
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private fx: { draw: Draw; t0: number; d: number; done: () => void }[] = [];
  private waits: { at: number; go: () => void }[] = [];
  private last = 0;
  private g: CanvasRenderingContext2D;

  constructor(private canvas: HTMLCanvasElement, private stage: HTMLElement, private board: HTMLElement) {
    this.g = canvas.getContext('2d')!;
    for (let i = 0; i < SIZE * SIZE; i++) this.cells.push({ soil: 0, tok: null, gone: [], ring: 0, ringColour: C.ink });
    const frame = (t: number) => { this.tick(Math.min(0.05, (t - this.last) / 1000)); this.last = t; requestAnimationFrame(frame); };
    requestAnimationFrame((t) => { this.last = t; frame(t); });
  }

  // Waits and effects run on simulation seconds, not wall time.
  wait(s: number) { return new Promise<void>((go) => this.waits.push({ at: this.now + s, go })); }
  play(d: number, draw: Draw) { return new Promise<void>((done) => this.fx.push({ t0: this.now, d, draw, done })); }
  private tick(dt: number) {
    if (!this.paused) this.now += dt * (this.rush || this.reduced ? 40 : this.speed);
    const due = this.waits.filter((w) => w.at <= this.now);
    this.waits = this.waits.filter((w) => w.at > this.now);
    for (const w of due) w.go();
    this.render();
  }

  vis(x: number, y: number) { return this.cells[y * SIZE + x]; }
  private box() {
    const s = this.stage.getBoundingClientRect(), b = this.board.getBoundingClientRect();
    return { x: b.left - s.left, y: b.top - s.top, c: b.width / SIZE };
  }
  centre(x: number, y: number): P { const b = this.box(); return { x: b.x + (x + 0.5) * b.c, y: b.y + (y + 0.5) * b.c }; }
  private of(el: HTMLElement): P {
    const s = this.stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
  }

  // Jump to a board: drops anything still moving.
  show(snap: Snap) {
    this.tags.clear();
    this.fx = [];
    for (const c of snap) {
      const v = this.vis(c.x, c.y);
      v.soil = c.soil; v.gone = []; v.ring = 0; v.tok = this.token(c);
      if (v.tok) v.tok.scale = 1;
    }
  }
  private token(c: CellView): Token | null {
    if (c.tree) return { kind: 'tree', name: c.tree.name, id: c.tree.id, scale: 0, glow: 0 };
    if (c.snag) return { kind: c.snag, name: c.snag, id: -1, scale: 0, glow: 0 };
    return null;
  }
  // Change the live board into the next one: what left shrinks, what arrived pops, soil fills.
  morph(snap: Snap) {
    const jobs: Promise<void>[] = [];
    for (const c of snap) {
      const v = this.vis(c.x, c.y), next = this.token(c), old = v.tok;
      if ((old?.id ?? null) !== (next?.id ?? null) || old?.kind !== next?.kind) {
        if (old) {
          v.gone.push(old);
          jobs.push(this.play(0.25, (_, p) => { old.scale = 1 - easeInCubic(p); if (p >= 1) v.gone = v.gone.filter((o) => o !== old); }));
        }
        v.tok = next;
        if (next) jobs.push(this.play(old ? 0.5 : 0.32, (_, p) => { const q = old ? Math.max(0, (p - 0.4) / 0.6) : p; next.scale = q ? easeOutBack(q) : 0; }));
      }
      if (v.soil !== c.soil) { const from = v.soil, to = c.soil; jobs.push(this.play(0.4, (_, p) => { v.soil = from + (to - from) * p; })); }
    }
    return Promise.all(jobs);
  }
  glow(x: number, y: number, d = 0.7) {
    const t = this.vis(x, y).tok;
    if (t) this.play(d, (_, p) => { t.glow = Math.sin(Math.PI * p); t.scale = p >= 1 ? 1 : 1 + 0.14 * Math.sin(Math.PI * Math.min(1, p * 2)); });
  }
  ring(x: number, y: number, verb: string, d = 0.8) {
    const v = this.vis(x, y); v.ringColour = VERB[verb];
    this.play(d, (_, p) => { v.ring = p >= 1 ? 0 : Math.sin(Math.PI * p); });
  }
  link(a: P, b: P, verb: string, d = 0.7) {
    return this.play(d, (g, p) => {
      const A = this.centre(a.x, a.y), B = this.centre(b.x, b.y), q = easeOutCubic(Math.min(1, p * 1.5));
      const x = A.x + (B.x - A.x) * q, y = A.y + (B.y - A.y) * q;
      g.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1; g.strokeStyle = g.fillStyle = VERB[verb]; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(x, y); g.stroke();
      g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
    });
  }
  // --- Absorb juice: a woken tree hands its value back to the tree that woke it (shape D, phase 2).
  // Every style ends with land(): the waker squashes, rings and sparks, so the hit reads the same.
  absorb(style: Juice, a: P, b: P, text: string, d = 0.9): Promise<void> {
    if (this.reduced) return this.link(a, b, 'add', 0.4);
    const fly = JUICE[style](this, a, b, text, d);
    return fly.then(() => this.land(b, text));
  }
  land(b: P, text = '') {
    const t = this.vis(b.x, b.y).tok, B = () => this.centre(b.x, b.y), c = () => this.box().c;
    if (t) this.play(0.35, (_, p) => { t.scale = p >= 1 ? 1 : 1 + 0.28 * Math.sin(Math.PI * p) * (1 - p); t.glow = 1 - p; });
    const sparks = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2 + Math.random() * 0.4, v: 0.6 + Math.random() * 0.6 }));
    return this.play(0.45, (g, p) => {
      const o = B(), r = c() * (0.3 + 0.5 * easeOutCubic(p));
      g.globalAlpha = 1 - p; g.strokeStyle = VERB.add; g.lineWidth = 4 * (1 - p) + 1;
      g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.stroke();
      g.fillStyle = '#FFD23F';
      for (const k of sparks) { const d = c() * 0.75 * k.v * easeOutCubic(p); g.beginPath(); g.arc(o.x + Math.cos(k.a) * d, o.y + Math.sin(k.a) * d, 3.2 * (1 - p) + 0.5, 0, 7); g.fill(); }
      if (text) { g.globalAlpha = Math.min(1, (1 - p) * 3); g.font = `800 ${Math.max(13, c() * 0.24)}px ${FONT.display}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = VERB.add; g.fillText(`+${text}`, o.x, o.y - c() * (0.55 + 0.3 * p)); }
    });
  }
  pill(g: CanvasRenderingContext2D, x: number, y: number, text: string, sx = 1, sy = 1, alpha = 1) {
    const c = this.box().c;
    g.save(); g.translate(x, y); g.scale(sx, sy); g.globalAlpha = alpha;
    g.font = `800 ${Math.max(13, c * 0.24)}px ${FONT.display}`;
    const w = g.measureText(text).width + 14, h = Math.max(20, c * 0.34);
    g.fillStyle = VERB.add; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 1);
    g.restore();
  }
  tok(p: P) { return this.vis(p.x, p.y).tok; }
  ends(a: P, b: P) { return { A: this.centre(a.x, a.y), B: this.centre(b.x, b.y), c: this.box().c }; }

  // A number lifts off its tree, hangs long enough to read, then arcs into a total.
  fly(x: number, y: number, text: string, verb: string, to: HTMLElement, side: number, d = 1.1) {
    return this.play(d, (g, p) => {
      const A = this.centre(x, y), B = this.of(to), c = this.box().c;
      const rise = easeOutBack(Math.min(1, p / 0.25)), q = easeInOutCubic(Math.max(0, (p - 0.45) / 0.55));
      const sx = A.x + side * c * 0.42, sy = A.y - c * 0.52 * rise;
      const px = sx + (B.x - sx) * q, py = sy + (B.y - sy) * q - Math.sin(Math.PI * q) * 46;
      g.font = `800 ${Math.max(15, c * 0.3)}px ${FONT.display}`;
      const w = g.measureText(text).width + 18, h = Math.max(24, c * 0.42);
      g.globalAlpha = Math.max(0, Math.min(1, p * 8, (1 - p) * 10)); g.fillStyle = VERB[verb];
      g.beginPath(); g.roundRect(px - w / 2, py - h / 2, w, h, 7); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, px, py + 1);
    });
  }

  private render() {
    const s = this.stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(s.width * dpr), H = Math.round(s.height * dpr);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    const g = this.g, b = this.box(), c = b.c;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, s.width, s.height);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const v = this.vis(x, y), X = b.x + x * c, Y = b.y + y * c;
      g.globalAlpha = 1; g.fillStyle = mix(C.ground, C.soil, v.soil <= 0 ? 0 : 0.18 + 0.82 * (v.soil / (v.soil + 14))); // shade is a hint, the number is exact
      g.beginPath(); g.roundRect(X + 2, Y + 2, c - 4, c - 4, c * 0.13); g.fill();
      const on = this.hover?.x === x && this.hover.y === y, hint = this.hint?.x === x && this.hint.y === y, ring = v.ring > 0.02;
      if (ring || on || hint) {
        g.globalAlpha = ring ? v.ring : 1; g.strokeStyle = ring ? v.ringColour : hint ? '#E0A800' : C.ink; g.lineWidth = 4;
        g.beginPath(); g.roundRect(X + 4, Y + 4, c - 8, c - 8, c * 0.11); g.stroke();
      }
    }
    this.cells.forEach((v, i) => {
      const X = b.x + ((i % SIZE) + 0.5) * c, Y = b.y + (Math.floor(i / SIZE) + 0.5) * c;
      for (const t of [...v.gone, ...(v.tok ? [v.tok] : [])]) this.drawToken(g, t, X, Y, c);
      const soil = Math.round(v.soil);
      if (soil <= 0) return;
      g.globalAlpha = 1; g.font = `700 ${Math.max(10, c * 0.19)}px ${FONT.body}`;
      const w = g.measureText(String(soil)).width + 8, h = Math.max(13, c * 0.23);
      g.fillStyle = C.panel; g.beginPath(); g.roundRect(X + c / 2 - w - 4, Y + c / 2 - h - 4, w, h, 4); g.fill();
      g.fillStyle = '#5E4428'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(soil), X + c / 2 - w / 2 - 4, Y + c / 2 - h / 2 - 3);
    });
    for (const [k, t] of this.tags) {
      const [x, y] = k.split(',').map(Number), X = b.x + (x + 1) * c, Y = b.y + y * c;
      g.globalAlpha = 1; g.font = `800 ${Math.max(11, c * 0.2)}px ${FONT.body}`;
      const w = g.measureText(t.text).width + 10, h = Math.max(15, c * 0.27);
      g.fillStyle = VERB[t.verb]; g.beginPath(); g.roundRect(X - w - 2, Y + 2, w, h, 5); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.text, X - w / 2 - 2, Y + 2 + h / 2 + 1);
    }
    for (const f of [...this.fx]) {
      const p = Math.min(1, (this.now - f.t0) / f.d);
      g.save(); f.draw(g, p); g.restore();
      if (p >= 1) { this.fx = this.fx.filter((o) => o !== f); f.done(); }
    }
  }
  private drawToken(g: CanvasRenderingContext2D, t: Token, X: number, Y: number, c: number) {
    if (t.scale <= 0.01) return;
    g.save(); g.translate(X, Y - c * 0.03); g.scale(t.scale, t.scale); g.globalAlpha = 1;
    if (t.kind === 'tree') {
      if (t.glow > 0.02) { g.globalAlpha = t.glow; g.fillStyle = '#FFD23F'; g.beginPath(); g.arc(0, 0, c * 0.47, 0, 7); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = colourOf(t.name); g.beginPath(); g.arc(0, 0, c * 0.39, 0, 7); g.fill();
    } else {
      g.fillStyle = TAG[t.kind === 'blight' ? 'blight' : 'deadwood']; g.rotate(Math.PI / 4);
      g.beginPath(); g.roundRect(-c * 0.25, -c * 0.25, c * 0.5, c * 0.5, c * 0.07); g.fill(); g.rotate(-Math.PI / 4);
    }
    const label = t.name.replace('Strangler ', '').replace(/ x .*/, ' mix');
    g.font = `700 ${c * (label.length > 6 ? 0.165 : 0.215)}px ${FONT.body}`;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 1);
    g.restore();
  }
}
