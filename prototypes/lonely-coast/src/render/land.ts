import * as THREE from 'three';
import { CONFIG } from '../config.ts';
import { clamp, noise2, smooth } from '../world/random.ts';
import { addGrain } from './grain.ts';
import type { World } from '../world/world.ts';

const COLUMN = 500;
const SKIRT = 20;

/** Row positions as distance inland. Rows hug the shore, so cliffs stay sharp. */
function rowDistances(step: number): number[] {
  const rows = [-150, -60, -20, -8, -3];
  const fine = Math.min(step, 10) / 2;
  for (let d = 0; d < 40; d += fine) rows.push(d);
  for (let d = 40; d <= 1000; d += step) rows.push(d);
  rows.push(1100, 1250);
  return rows;
}

const GRASS = new THREE.Color('#4c6829');
const GRASS_DRY = new THREE.Color('#6b7033');
const GRASS_DARK = new THREE.Color('#385223');
const ROCK = new THREE.Color('#a89b80');
const ROCK_DARK = new THREE.Color('#7d7464');
const SAND = new THREE.Color('#c9b98f');

/** Ground colour, shared with grass so blades melt into the meadow. */
export function paint(world: World, x: number, y: number, z: number, up: number, out: THREE.Color): void {
  const patch = noise2(world.seed, 20, x / 60, z / 60) * 0.6 + noise2(world.seed, 21, x / 17, z / 17) * 0.4;
  out.copy(GRASS).lerp(patch > 0 ? GRASS_DRY : GRASS_DARK, Math.abs(patch) * 0.8);
  const layers = noise2(world.seed, 22, x / 40, y / 7) * 0.5 + 0.5;
  const rock = ROCK.clone().lerp(ROCK_DARK, layers * 0.7);
  // up is the normal's y: 0.82 is about 35 degrees.
  out.lerp(rock, 1 - smooth(0.68, 0.84, up + patch * 0.06));
  out.lerp(SAND, 1 - smooth(1.2, 2.6, y));
}

export interface LandGrid {
  rows: number;
  surfaceCount: number;
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
}

/** One column of coast. x is local to x0; z and y are world values. */
export function landGrid(world: World, x0: number, size: number, step: number): LandGrid {
  const work = landGridSteps(world, x0, size, step);
  for (;;) {
    const next = work.next();
    if (next.done) return next.value;
  }
}

/** The same work in small pieces, so a frame can stop part way. */
function* landGridSteps(world: World, x0: number, size: number, step: number): Generator<void, LandGrid> {
  const inland = rowDistances(step);
  const rows = inland.length;
  const cols = Math.round(size / step) + 1;
  const surfaceCount = rows * cols;
  const total = surfaceCount + rows * 2;
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const colour = new THREE.Color();
  const e = 0.5;

  for (let c = 0; c < cols; c++) {
    const x = x0 + c * step;
    const shore = world.shore(x);
    for (let r = 0; r < rows; r++) {
      const i = (c * rows + r) * 3;
      const z = shore - inland[r]!;
      const y = world.height(x, z);
      const nx = world.height(x - e, z) - world.height(x + e, z);
      const nz = world.height(x, z - e) - world.height(x, z + e);
      const length = Math.hypot(nx, 2 * e, nz);
      positions.set([x - x0, y, z], i);
      normals.set([nx / length, (2 * e) / length, nz / length], i);
      paint(world, x, y, z, (2 * e) / length, colour);
      colors.set([colour.r, colour.g, colour.b], i);
    }
    yield;
  }

  const indices: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) => indices.push(a, b, c, b, d, c);
  // Skirts face both ways themselves: a double-sided material would flip their normals and show dark specks.
  const skirt = (a: number, b: number, c: number, d: number) => {
    quad(a, b, c, d);
    quad(a, c, b, d);
  };
  for (let c = 0; c < cols - 1; c++) {
    for (let r = 0; r < rows - 1; r++) {
      const a = c * rows + r;
      quad(a, a + rows, a + 1, a + rows + 1);
    }
  }

  // Skirts hang from both side edges and hide cracks between detail levels.
  [0, cols - 1].forEach((c, side) => {
    for (let r = 0; r < rows; r++) {
      const from = (c * rows + r) * 3;
      const to = (surfaceCount + side * rows + r) * 3;
      for (const list of [positions, normals, colors]) list.copyWithin(to, from, from + 3);
      positions[to + 1]! -= SKIRT;
    }
    for (let r = 0; r < rows - 1; r++) {
      const top = c * rows + r;
      const low = surfaceCount + side * rows + r;
      skirt(top, top + 1, low, low + 1);
    }
  });

  return { rows, surfaceCount, positions, normals, colors, indices: new Uint32Array(indices) };
}

function detail(distance: number): number {
  if (distance < 750) return 5;
  if (distance < 1500) return 10;
  return distance < 3000 ? 25 : 50;
}

export function createLand(world: World, root: THREE.Group) {
  const material = addGrain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 1);
  const columns = new Map<number, { mesh: THREE.Mesh; step: number }>();
  const reach = Math.ceil(CONFIG.view.distance / COLUMN);

  let job: { c: number; step: number; work: Generator<void, LandGrid> } | null = null;

  const place = (c: number, step: number, grid: LandGrid) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(grid.positions, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(grid.normals, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(grid.colors, 3));
    geometry.setIndex(new THREE.BufferAttribute(grid.indices, 1));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.x = c * COLUMN;
    mesh.castShadow = mesh.receiveShadow = true;
    remove(c);
    root.add(mesh);
    columns.set(c, { mesh, step });
  };

  const remove = (c: number) => {
    const old = columns.get(c);
    if (!old) return;
    root.remove(old.mesh);
    old.mesh.geometry.dispose();
    columns.delete(c);
  };

  /** Nearest column whose detail is missing or too coarse. */
  const nextJob = (x: number): typeof job => {
    const here = Math.floor(x / COLUMN);
    for (let k = 0; k <= reach * 2; k++) {
      const c = here + (k % 2 ? (k + 1) / 2 : -k / 2);
      const away = Math.abs(x - clamp(x, c * COLUMN, (c + 1) * COLUMN));
      const have = columns.get(c)?.step;
      const want = detail(away);
      // Finer than needed is kept until 250 m past the limit, so pacing on a border does not rebuild.
      if (have !== undefined && (have === want || (have < want && detail(Math.max(0, away - 250)) <= have))) continue;
      return { c, step: want, work: landGridSteps(world, c * COLUMN, COLUMN, want) };
    }
    return null;
  };

  return {
    /** Work on missing columns, nearest first, for about `budget` milliseconds. */
    update(x: number, budget: number): void {
      const here = Math.floor(x / COLUMN);
      for (const c of [...columns.keys()]) if (Math.abs(c - here) > reach + 1) remove(c);
      if (job && Math.abs(job.c - here) > reach + 1) job = null;
      const end = performance.now() + budget;
      while (performance.now() < end) {
        job ??= nextJob(x);
        if (!job) return;
        const next = job.work.next();
        if (!next.done) continue;
        place(job.c, job.step, next.value);
        job = null;
      }
    },
  };
}
