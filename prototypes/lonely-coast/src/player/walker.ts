import { CONFIG } from '../config.ts';
import type { World } from '../world/world.ts';

export interface Walker {
  x: number;
  /** Height of the feet. */
  y: number;
  z: number;
  vy: number;
  grounded: boolean;
  safe: { x: number; y: number; z: number };
}

/** forward and right are -1..1. Yaw 0 faces -z and grows to the left, as in Three.js. */
export interface Move {
  forward: number;
  right: number;
  yaw: number;
  speed: number;
}

const MAX_DT = 0.05;
const PIECE = 0.25;
const BODY = 0.3;
const HEAD = 1.8;
const { bridge: B, player: P } = CONFIG;

const bridgeNear = (world: World, x: number) => world.bridge(Math.floor(x / CONFIG.cell));

function spanUnder(world: World, x: number, z: number) {
  const b = bridgeNear(world, x);
  if (!b || x < b.giant.x0 || x > b.giant.x1 || Math.abs(z - b.giant.z) > B.width / 2) return null;
  const i = Math.min(
    b.spans.length - 1,
    Math.floor(((x - b.giant.x0) / (b.giant.x1 - b.giant.x0)) * b.spans.length),
  );
  const span = b.spans[i]!;
  return span.present ? { span, deckY: b.giant.deckY } : null;
}

/** Highest of land and deck that feet at feetY can stand on. */
export function surfaceAt(world: World, x: number, z: number, feetY: number): number {
  const land = world.height(x, z);
  const deck = spanUnder(world, x, z);
  return deck && deck.deckY <= feetY + P.stepUp ? Math.max(land, deck.deckY) : land;
}

/** True when stone fills this spot for a body with feet at y. */
function insideStone(world: World, x: number, z: number, y: number): boolean {
  const b = bridgeNear(world, x);
  if (!b) return false;
  const side = z - b.giant.z;
  const half = B.width / 2;
  const deckY = b.giant.deckY;
  if (Math.abs(side) > half + BODY) return false;

  for (const p of b.piers) if (Math.abs(x - p.x) <= B.pierLength / 2 + BODY && y < p.topY) return true;

  const under = spanUnder(world, x, Math.min(b.giant.z + half, Math.max(b.giant.z - half, z)));
  if (!under) return false;
  if (y < deckY - P.stepUp && y + HEAD > deckY - B.thickness) return true;
  const wall = side > 0 ? under.span.parapetSea : under.span.parapetLand;
  return (
    wall && Math.abs(side) > half - B.parapetThick - BODY && y >= deckY - P.stepUp && y < deckY + B.parapetHeight
  );
}

function canEnter(world: World, w: Walker, x: number, z: number): boolean {
  // Someone already inside stone may always leave.
  if (insideStone(world, x, z, w.y) && !insideStone(world, w.x, w.z, w.y)) return false;
  const surface = surfaceAt(world, x, z, w.y);
  const rise = surface - w.y;
  if (rise <= 0) return true;
  if (rise > P.stepUp) return false;
  return surface !== world.height(x, z) || world.slopeDeg(x, z) <= P.maxSlopeDeg;
}

function isSafe(world: World, w: Walker): boolean {
  if (!w.grounded || w.y <= 1) return false;
  return ([[3, 0], [-3, 0], [0, 3], [0, -3]] as const).every(
    ([dx, dz]) => Math.abs(surfaceAt(world, w.x + dx, w.z + dz, w.y) - w.y) <= 3,
  );
}

export function stepWalker(world: World, start: Walker, move: Move, frame: number): Walker {
  const w: Walker = { ...start };
  const dt = Math.min(frame, MAX_DT);
  const size = Math.max(1, Math.hypot(move.forward, move.right));
  const f = (move.forward / size) * move.speed * dt;
  const r = (move.right / size) * move.speed * dt;
  const dx = -Math.sin(move.yaw) * f + Math.cos(move.yaw) * r;
  const dz = -Math.cos(move.yaw) * f - Math.sin(move.yaw) * r;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / PIECE));

  for (let i = 0; i < n; i++) {
    const x = w.x + dx / n;
    const z = w.z + dz / n;
    if (canEnter(world, w, x, z)) {
      w.x = x;
      w.z = z;
    } else if (canEnter(world, w, x, w.z)) w.x = x;
    else if (canEnter(world, w, w.x, z)) w.z = z;

    const ground = surfaceAt(world, w.x, w.z, w.y);
    if (w.grounded && w.y - ground <= P.stepUp) {
      w.y = ground;
      w.vy = 0;
    } else {
      w.grounded = false;
      w.vy -= P.gravity * (dt / n);
      const y = w.y + w.vy * (dt / n);
      // Checked from the old height, so a fast fall cannot skip past a deck.
      if (y <= ground) {
        w.y = ground;
        w.vy = 0;
        w.grounded = true;
      } else w.y = y;
    }
  }

  if (w.y < -1) return { ...w.safe, vy: 0, grounded: true, safe: w.safe };
  if (isSafe(world, w)) w.safe = { x: w.x, y: w.y, z: w.z };
  return w;
}

/** Stand on the bay shore looking along the bridge to its far end. */
export function spawn(world: World, cell = 0): Walker & { yaw: number } {
  const g = world.giant(cell);
  if (!g) throw new Error(`No giant in cell ${cell}`);
  const x = g.x0 + 0.3 * (g.x1 - g.x0);
  const z = world.shore(x) - 60;
  const y = world.height(x, z);
  const yaw = Math.atan2(-(g.x1 - x), -(g.z - z));
  return { x, y, z, vy: 0, grounded: true, safe: { x, y, z }, yaw };
}
