import * as THREE from 'three';
import { CONFIG } from '../config.ts';
import type { Bridge } from '../world/bridge.ts';
import { clamp, hash, mix, noise2, smooth } from '../world/random.ts';
import type { World } from '../world/world.ts';
import { addGrain } from './grain.ts';

type Point = [number, number, number];

const STONE = new THREE.Color('#bdab88');
const STONE_OLD = new THREE.Color('#8b7f68');
const DAMP = new THREE.Color('#4b5540');
const IVY = new THREE.Color('#43612d');
const { width, thickness, pierLength, parapetHeight, parapetThick } = CONFIG.bridge;
const HALF = width / 2;
const CROWN = 2;
const FOOT = 2;

/** Whole bridge as flat-shaded triangles, local to (x0, 0, z). */
export function bridgeGeometry(b: Bridge): THREE.BufferGeometry {
  const { x0, x1, deckY, cell } = b.giant;
  const length = x1 - x0;
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const colour = new THREE.Color();

  const paint = ([x, y, z]: Point) => {
    const patch = noise2(cell, 30, (x + z) / 9, y / 9) * 0.5 + 0.5;
    colour.copy(STONE).lerp(STONE_OLD, patch * 0.8);
    colour.lerp(DAMP, (1 - smooth(2, 16 + patch * 10, y)) * 0.85);
    const hang = 3 + 16 * Math.max(0, noise2(cell, 31, x / 14, z / 14));
    colour.lerp(IVY, smooth(deckY - hang - 3, deckY - hang + 2, y) * smooth(0.25, 0.6, patch) * 0.8);
    colors.push(colour.r, colour.g, colour.b);
  };
  const triangle = (p: Point, q: Point, r: Point) => {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const;
    const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]] as const;
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
    const size = Math.hypot(...n);
    if (size < 1e-9) return;
    for (const point of [p, q, r]) {
      positions.push(...point);
      normals.push(n[0] / size, n[1] / size, n[2] / size);
      paint(point);
    }
  };
  /** Grid of quads over u, v in 0..1; the visible side is du x dv. */
  const patch = (nu: number, nv: number, at: (u: number, v: number) => Point) => {
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const [a, c, d, e] = [at(i / nu, j / nv), at((i + 1) / nu, j / nv), at(i / nu, (j + 1) / nv), at((i + 1) / nu, (j + 1) / nv)];
        triangle(a, c, e);
        triangle(a, e, d);
      }
    }
  };
  const block = (
    xa: number, xb: number, ya: number, yb: number, za: number, zb: number,
    top: (x: number, z: number) => number = () => yb,
  ) => {
    const nx = Math.max(1, Math.round((xb - xa) / 7));
    const ny = Math.max(1, Math.round((yb - ya) / 7));
    const nz = Math.max(1, Math.round((zb - za) / 6));
    const y = (x: number, z: number, v: number) => mix(ya, top(x, z), v);
    const X = (u: number) => clamp(mix(xa, xb, u), 0, length);
    const Z = (u: number) => mix(za, zb, u);
    patch(nx, ny, (u, v) => [X(u), y(X(u), zb, v), zb]);
    patch(nx, ny, (u, v) => [X(1 - u), y(X(1 - u), za, v), za]);
    patch(nz, ny, (u, v) => [X(1), y(X(1), Z(1 - u), v), Z(1 - u)]);
    patch(nz, ny, (u, v) => [X(0), y(X(0), Z(u), v), Z(u)]);
    patch(nx, nz, (u, v) => [X(u), y(X(u), Z(1 - v), 1), Z(1 - v)]);
  };
  const chip = (i: number, j: number) => hash(cell, Math.round(i), Math.round(j), 32);

  b.spans.forEach((span, i) => {
    if (!span.present) return;
    const xa = span.xa - x0;
    const xb = span.xb - x0;
    const radius = (xb - xa - pierLength) / 2;
    const middle = (xa + xb) / 2;
    const brokenA = i > 0 && !b.spans[i - 1]!.present;
    const brokenB = i < b.spans.length - 1 && !b.spans[i + 1]!.present;
    // Broken ends are jagged, always inward, so nothing is drawn past the walkable deck.
    const X = (u: number, z: number, y: number) => {
      if (u === 0 && brokenA) return xa + 2 * chip(z * 3 + xa, y);
      if (u === 1 && brokenB) return xb - 2 * chip(z * 3 + xb, y);
      return mix(xa, xb, u);
    };
    const under = (u: number) => {
      const flat = deckY - thickness;
      if (!span.arch) return flat;
      const away = Math.abs(mix(xa, xb, u) - middle);
      if (away >= radius) return flat - CROWN - radius;
      return flat - CROWN - radius + Math.sqrt(radius * radius - away * away);
    };
    const slices = 28;
    const Z = (v: number) => mix(-HALF, HALF, v);
    const side = (z: number, u: number, v: number): Point => {
      const y = mix(under(u), deckY, v);
      return [X(u, z, y), y, z];
    };
    patch(slices, 5, (u, v) => side(HALF, u, v));
    patch(slices, 5, (u, v) => side(-HALF, 1 - u, v));
    patch(slices, 6, (u, v) => [X(u, Z(1 - v), deckY), deckY, Z(1 - v)]);
    patch(slices, 4, (u, v) => [X(u, Z(v), under(u)), under(u), Z(v)]);
    if (brokenA) patch(6, 5, (u, v) => { const y = mix(under(0), deckY, v); return [X(0, Z(u), y), y, Z(u)]; });
    if (brokenB) patch(6, 5, (u, v) => { const y = mix(under(1), deckY, v); return [X(1, Z(1 - u), y), y, Z(1 - u)]; });

    const wallA = xa + (brokenA ? 2 : 0);
    const wallB = xb - (brokenB ? 2 : 0);
    if (span.parapetSea) block(wallA, wallB, deckY, deckY + parapetHeight, HALF - parapetThick, HALF);
    if (span.parapetLand) block(wallA, wallB, deckY, deckY + parapetHeight, -HALF, -HALF + parapetThick);
  });

  b.piers.forEach((p) => {
    const x = p.x - x0;
    const half = pierLength / 2;
    if (p.standing) block(x - half, x + half, p.baseY, p.topY, -HALF, HALF);
    else block(x - half, x + half, p.baseY, p.topY, -HALF, HALF, (px, pz) => p.topY - 9 * chip(px * 5, pz * 5) * smooth(0, 20, p.topY - p.baseY));
    const waterline = Math.max(p.baseY + CONFIG.bridge.pierSink, 0);
    const footTop = Math.min(waterline + 7, p.topY - 10);
    if (footTop > p.baseY) block(x - half - FOOT, x + half + FOOT, p.baseY, footTop, -HALF - FOOT, HALF + FOOT);
    const spring = deckY - thickness - CROWN - (length / b.spans.length - pierLength) / 2;
    if (p.standing && spring - 3 > footTop) block(x - half - 1, x + half + 1, spring - 3, spring, -HALF - 1, HALF + 1);
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

export function createBridges(world: World, root: THREE.Group) {
  const material = addGrain(
    // The offset keeps the deck visible where it lies flush with the headland.
    new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    }),
    0.7,
    true,
  );
  const drawn = new Map<number, THREE.Mesh | null>();
  const reach = CONFIG.view.distance;
  return {
    update(x: number): void {
      const first = Math.floor((x - reach) / CONFIG.cell);
      const last = Math.floor((x + reach) / CONFIG.cell);
      for (const [cell, mesh] of drawn) {
        if (cell >= first && cell <= last) continue;
        if (mesh) {
          root.remove(mesh);
          mesh.geometry.dispose();
        }
        drawn.delete(cell);
      }
      for (let cell = first; cell <= last; cell++) {
        if (drawn.has(cell)) continue;
        const b = world.bridge(cell);
        const mesh = b && new THREE.Mesh(bridgeGeometry(b), material);
        if (b && mesh) {
          mesh.position.set(b.giant.x0, 0, b.giant.z);
          mesh.castShadow = mesh.receiveShadow = true;
          root.add(mesh);
        }
        drawn.set(cell, mesh);
      }
    },
  };
}
