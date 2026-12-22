import * as THREE from 'three';
import { hash } from '../world/random.ts';
import { KINDS, scatterTile, type Kind } from '../world/scatter.ts';
import type { World } from '../world/world.ts';
import { swap } from './air.ts';
import { paint } from './land.ts';

/** All shapes are one unit tall and stand on y = 0. */
function shape(points: number[], normals: number[], shades: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(shades.flatMap((s) => [s, s, s]), 3));
  return g;
}

function grassShape(): THREE.BufferGeometry {
  const points: number[] = [];
  const normals: number[] = [];
  const shades: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const r = 0.95 * Math.sqrt(hash(5, i, 0, 0));
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const lean = 0.35;
    const w = 0.045;
    const [sx, sz] = [Math.cos(a * 3.1) * w, Math.sin(a * 3.1) * w];
    points.push(x - sx, -0.1, z - sz, x + sx, -0.1, z + sz, x + Math.cos(a * 1.7) * lean, 0.55 + 0.45 * hash(5, i, 1, 0), z + Math.sin(a * 1.7) * lean);
    shades.push(0.75, 0.75, 1.75);
    // Mostly up, like the ground, but tilted outward so a tuft has a lit and a shaded side.
    const out = new THREE.Vector3(Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55).normalize();
    for (let k = 0; k < 3; k++) normals.push(out.x, out.y, out.z);
  }
  return shape(points, normals, shades);
}

function flowerShape(): THREE.BufferGeometry {
  const points = [-0.02, 0, 0, 0.02, 0, 0, 0, 1, 0];
  const shades = [0.25, 0.25, 0.25];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = a + 0.85;
    points.push(0, 0.95, 0, Math.cos(b) * 0.24, 1.02, Math.sin(b) * 0.24, Math.cos(a) * 0.24, 1.02, Math.sin(a) * 0.24);
    shades.push(0.8, 1, 1);
  }
  return shape(points, points.map((_, i) => (i % 3 === 1 ? 1 : 0)), shades);
}

function lumpy(g: THREE.BufferGeometry, amount: number, shade: (y: number) => number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const shades: number[] = [];
  for (let i = 0; i < p.count; i++) {
    // Keyed by position, so shared corners move together and no gap opens.
    const n = hash(9, Math.round(p.getX(i) * 500), Math.round(p.getY(i) * 500), Math.round(p.getZ(i) * 500));
    const k = 1 + (n - 0.5) * amount;
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    const s = shade(p.getY(i)) * (0.85 + 0.3 * n);
    shades.push(s, s, s);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  g.computeVertexNormals();
  return g;
}

function treeShape(): THREE.BufferGeometry {
  // Slim cypress: trunk, then a flame-shaped crown with enough rings to look ragged.
  const outline = [new THREE.Vector2(0.012, -0.05), new THREE.Vector2(0.014, 0.06)];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    outline.push(new THREE.Vector2(0.092 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * t ** 0.62)) + 0.001, 0.07 + 0.93 * t));
  }
  const g = new THREE.LatheGeometry(outline, 12);
  return lumpy(g, 0.75, (y) => (y < 0.065 ? 0.45 : 0.6 + 0.55 * y));
}

function rockShape(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.8, 1);
  g.scale(1.1, 0.75, 0.85);
  g.translate(0, 0.35, 0);
  return lumpy(g, 0.45, () => 0.95);
}

const FLOWERS = ['#ffffff', '#f7f3e6', '#8fa8ff', '#7f95f0', '#ffd95a'].map((c) => new THREE.Color(c));
const TREE = [new THREE.Color('#4a6635'), new THREE.Color('#6b8543')] as const;
const ROCK = [new THREE.Color('#978c78'), new THREE.Color('#b0a48a')] as const;

export function createPlants(world: World, root: THREE.Group) {
  const time = { value: 0 };
  /** Fades and sways plants in the vertex shader. Distance is taken from the camera to the plant's foot. */
  const living = (kind: Kind, sway: number, side: THREE.Side, through: number) => {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side });
    const { range } = KINDS[kind];
    material.onBeforeCompile = (s) => {
      s.uniforms.time = time;
      s.vertexShader = swap(s.vertexShader, '#include <common>', '#include <common>\nuniform float time;\nvarying float tip;');
      s.vertexShader = swap(
        s.vertexShader,
        '#include <begin_vertex>',
        `#include <begin_vertex>
        tip = clamp(position.y, 0.0, 1.0);
        vec4 foot = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed *= 1.0 - smoothstep(${(range * 0.7).toFixed(1)}, ${(range * 0.97).toFixed(1)}, distance(foot.xyz, cameraPosition));
        float gust = sin(time * 1.3 + foot.z * 0.21 + foot.x * 0.0628318) + 0.5 * sin(time * 2.9 + foot.z * 0.9 + foot.x * 0.6283185);
        transformed.x += ${sway.toFixed(3)} * gust * max(position.y, 0.0) * max(position.y, 0.0);`,
      );
      s.fragmentShader = swap(s.fragmentShader, '#include <common>', '#include <common>\nvarying float tip;');
      // Both faces of a blade take light from above.
      if (side === THREE.DoubleSide) {
        s.fragmentShader = swap(
          s.fragmentShader, '#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;',
        );
      }
      // Leaves glow when the sun is behind them.
      s.fragmentShader = swap(
        s.fragmentShader,
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        float against = pow(max(dot(normalize((vec4(vAir, 0.0) * viewMatrix).xyz), SUN_DIR), 0.0), 3.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.2, 0.5) * sunLights[0].color * (${(through / Math.PI).toFixed(4)} * sunLit * against * tip);`,
      );
    };
    // Without this, kinds would share one compiled shader and its fade range.
    material.customProgramCacheKey = () => `plant ${kind}`;
    return material;
  };

  const looks = {
    grass: { geometry: grassShape(), material: living('grass', 0.13, THREE.DoubleSide, 0.7) },
    flower: { geometry: flowerShape(), material: living('flower', 0.12, THREE.DoubleSide, 0.5) },
    tree: { geometry: treeShape(), material: living('tree', 0.012, THREE.FrontSide, 0.12) },
    rock: { geometry: rockShape(), material: living('rock', 0, THREE.FrontSide, 0) },
  };
  const kinds = (Object.keys(KINDS) as Kind[]).map((kind) => ({ kind, ...KINDS[kind], ...looks[kind], tiles: new Map<string, THREE.InstancedMesh | null>() }));

  const dummy = new THREE.Object3D();
  const colour = new THREE.Color();
  const build = (k: (typeof kinds)[number], tx: number, tz: number): THREE.InstancedMesh | null => {
    const items = scatterTile(world, k.kind, tx, tz);
    if (!items.length) return null;
    const mesh = new THREE.InstancedMesh(k.geometry, k.material, items.length);
    const [x0, z0] = [tx * k.tile, tz * k.tile];
    items.forEach((item, i) => {
      dummy.position.set(item.x - x0, item.y, item.z - z0);
      dummy.rotation.y = item.turn;
      dummy.scale.setScalar(item.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (k.kind === 'grass') paint(world, item.x, item.y, item.z, 1, colour);
      else if (k.kind === 'flower') colour.copy(FLOWERS[Math.floor(item.tint * FLOWERS.length)]!);
      else colour.copy((k.kind === 'tree' ? TREE : ROCK)[0]).lerp((k.kind === 'tree' ? TREE : ROCK)[1], item.tint);
      mesh.setColorAt(i, colour);
    });
    mesh.position.set(x0, 0, z0);
    mesh.receiveShadow = true;
    mesh.castShadow = k.kind === 'tree' || k.kind === 'rock';
    mesh.computeBoundingSphere();
    root.add(mesh);
    return mesh;
  };

  return {
    /** Build up to `budget` missing tiles per kind, nearest first. */
    update(at: { x: number; z: number }, now: number, budget: number): void {
      time.value = now;
      for (const k of kinds) {
        const [cx, cz] = [Math.floor(at.x / k.tile), Math.floor(at.z / k.tile)];
        // One spare ring, so tiles are ready before their plants grow into view.
        const reach = Math.ceil(k.range / k.tile) + 1;
        for (const [key, mesh] of k.tiles) {
          const [tx, tz] = key.split(',').map(Number) as [number, number];
          if (Math.max(Math.abs(tx - cx), Math.abs(tz - cz)) <= reach + 1) continue;
          if (mesh) {
            root.remove(mesh);
            mesh.dispose();
          }
          k.tiles.delete(key);
        }
        let left = budget;
        for (let ring = 0; ring <= reach && left > 0; ring++) {
          for (let tx = cx - ring; tx <= cx + ring && left > 0; tx++) {
            for (let tz = cz - ring; tz <= cz + ring && left > 0; tz += Math.abs(tx - cx) === ring || ring === 0 ? 1 : ring * 2) {
              const key = `${tx},${tz}`;
              if (k.tiles.has(key)) continue;
              const mesh = build(k, tx, tz);
              k.tiles.set(key, mesh);
              if (mesh) left--;
            }
          }
        }
      }
    },
  };
}
