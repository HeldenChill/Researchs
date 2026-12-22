import { CONFIG } from './config.ts';
import { createDebug } from './debug.ts';
import { parseOptions } from './options.ts';
import { createInput } from './player/input.ts';
import { spawn, stepWalker, type Walker } from './player/walker.ts';
import { createBridges } from './render/bridges.ts';
import { createLand } from './render/land.ts';
import { createPlants } from './render/plants.ts';
import { createSea } from './render/sea.ts';
import { createStage } from './render/stage.ts';
import { createWorld } from './world/world.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const hint = document.querySelector<HTMLElement>('#hint')!;
const options = parseOptions(location.search);
const world = createWorld(options.seed);
const stage = createStage(canvas);
const input = createInput(canvas);
canvas.addEventListener('click', () => hint.remove(), { once: true });

const start = spawn(world);
let walker: Walker = start;
input.yaw = options.yaw ?? start.yaw;
input.pitch = options.pitch ?? 0.12;
if (options.x !== undefined || options.z !== undefined) {
  const x = options.x ?? start.x;
  const z = options.z ?? world.shore(x) - 60;
  const y = world.height(x, z);
  walker = { x, y, z, vy: 0, grounded: true, safe: start.safe };
}

const land = createLand(world, stage.root);
const bridges = createBridges(world, stage.root);
const plants = createPlants(world, stage.root);
const sea = createSea(world, stage.scene);
land.update(walker.x, Infinity);
plants.update(walker, 0, Infinity);

const debug = createDebug(options.seed, () => {
  let cell = Math.floor(walker.x / CONFIG.cell) + 1;
  while (!world.giant(cell)) cell++;
  const next = spawn(world, cell);
  walker = next;
  input.yaw = next.yaw;
  land.update(walker.x, Infinity);
});

if (import.meta.env.DEV) {
  Object.assign(window, { lonely: { input, world, get walker() { return walker; }, set walker(w: Walker) { walker = w; } } });
}

let last = performance.now();
stage.renderer.setAnimationLoop((now) => {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  const speed = debug.fast ? CONFIG.player.fast : input.run ? CONFIG.player.run : CONFIG.player.walk;
  debug.show(walker, dt);
  walker = stepWalker(world, walker, { forward: input.forward, right: input.right, yaw: input.yaw, speed }, dt);
  stage.follow({ x: walker.x, y: walker.y + CONFIG.player.eye, z: walker.z });
  stage.camera.rotation.set(input.pitch, input.yaw, 0);
  land.update(walker.x, 3);
  bridges.update(walker.x);
  plants.update(walker, now / 1000, 2);
  sea.update(stage.camera.position, stage.origin.x, now / 1000);
  stage.renderer.render(stage.scene, stage.camera);
});
