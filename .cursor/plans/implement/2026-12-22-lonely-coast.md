# Lonely Coast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (this repo does not use subagent-driven-development unless the owner asks). Steps use checkbox (`- [x]`) syntax for tracking. Tick a step only when its result was observed; otherwise write PENDING with the reason.

**Goal:** A browser walk along an endless procedural coast where giant ruined bridges make the player feel lonely and small.

**Architecture:** Pure generation code turns a seed into giants, land height, bridge parts and plants, with no Three.js import. A pure walker moves the player over it. A render layer reads both and draws near a shifting origin.

**Tech Stack:** Vite 5.4.11, TypeScript 5.6.3, Three.js 0.186.0, vitest 2.1.8.

**Spec:** [.cursor/plans/design/2026-12-22-lonely-coast.md](../design/2026-12-22-lonely-coast.md)

## Global Constraints

- Everything lives in `prototypes/lonely-coast/`. Dependencies: `three` plus dev `@types/three`, `typescript`, `vite`, `vitest`. Nothing else.
- Files in `src/world/` and `src/player/` never import Three.js or touch the DOM.
- All tuning numbers live in `src/config.ts`.
- Same seed and cell give identical output in any visit order. Never use `Math.random` in generation.
- Axes: `x` along the shore, `z` positive toward the sea, `y` up, sea level `y = 0`. Units are metres.
- No quests, people, sound, map, markers or on-screen text while walking. The start hint disappears on click.
- Never change an expected test value to make a test pass. Stop and report instead.
- Work on branch `feat/lonely-coast`. No push, no merge.

## Review Focus

1. Walking off a broken span: the player falls, touches the sea and returns to safe ground, not to the edge. (Task 4)
2. Tab hidden, then shown again: one long frame must not throw the player through the ground. (Task 4)
3. Focus lost while a key is held: the player must not keep walking alone. (Task 5)
4. Very far or negative positions, such as `x = -3,000,000`: still deterministic and walkable, without jitter. (Tasks 2 and 5)
5. A bad seed in the URL, such as `?seed=abc`: fall back to seed 1. (Task 5)

## File map

```mermaid
flowchart LR
    CFG[config] --> W
    subgraph W[world, pure]
        R[random] --> G[giants] --> T[terrain]
        G --> B[bridge]
        T --> B
        T --> SC[scatter]
    end
    W --> P[player walker, pure]
    W --> V[render]
    P --> M[main]
    V --> M
```

| File | Responsibility |
|---|---|
| `src/config.ts` | Every tuning number |
| `src/world/random.ts` | Hash, noise, smooth helpers |
| `src/world/giants.ts` | Where each bridge stands |
| `src/world/terrain.ts` | Shore, ridge, height, slope |
| `src/world/bridge.ts` | Bridge parts, then damage |
| `src/world/scatter.ts` | Plant and rock positions |
| `src/world/world.ts` | One cached entry point for the above |
| `src/player/walker.ts` | Movement rules |
| `src/player/input.ts` | Keyboard and mouse |
| `src/render/{stage,land,sea,bridges,plants}.ts` | Drawing |
| `src/main.ts`, `src/debug.ts` | Loop, URL options, hidden test panel |

---

### Task 1: Project, random helpers, giant placement

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `src/config.ts`, `src/world/random.ts`, `src/world/giants.ts`; test `test/giants.test.ts`.

**Interfaces, produces:**

```ts
// random.ts
hash(seed: number, a: number, b: number, c: number): number        // 0 <= n < 1
noise2(seed: number, channel: number, x: number, z: number): number // -1..1, value noise, smoothstep blend
clamp(v, lo, hi); mix(a, b, t); smooth(a, b, v)                    // smooth = clamped smoothstep
// giants.ts
interface Giant { cell: number; x0: number; x1: number; z: number; deckY: number; bayDepth: number }
giantAt(seed: number, cell: number): Giant | null
```

- [x] **Step 1:** `git switch -c feat/lonely-coast`. Create the project files. Copy `tsconfig.json` from `prototypes/sandworm-driver-demo`; the Vite config needs no aliases. Scripts: `dev`, `build`, `typecheck`, `test` as there. `.gitignore`: `node_modules`, `dist`, `.vite`. Run `npm install`.

- [x] **Step 2:** Write `src/config.ts`:

```ts
export const CONFIG = {
  cell: 3000, giantChance: 0.7,
  bridge: { minLength: 900, maxLength: 1600, minDeck: 90, maxDeck: 140, width: 24, thickness: 6,
            spanTarget: 80, pierLength: 14, pierSink: 5, parapetHeight: 1.4, parapetThick: 0.8,
            gapChance: 0.4, parapetMissing: 0.35, archMissing: 0.15 },
  bay: { minDepth: 300, maxDepth: 400 },
  headland: { plateau: 50, radius: 500, overhang: 40 },
  meadow: { ridgeMid: 550, ridgeVary: 150, ridgeRun: 250, ridgeRise: 300 },
  seaDepth: 25,
  player: { eye: 1.7, walk: 3, run: 7, fast: 40, maxSlopeDeg: 40, stepUp: 0.5, gravity: 20 },
  view: { distance: 5000, fogDensity: 0.00035 },
};
```

- [x] **Step 3:** Write failing tests:

```ts
test('hash is pinned', () => expect(hash(1, 2, 3, 4)).toBeCloseTo(0.3568090305, 9));
test('start cell always has a giant', () => { for (let s = 1; s <= 200; s++) expect(giantAt(s, 0)).not.toBeNull(); });
test('about 70 percent of other cells have one', () => {
  let n = 0; for (let s = 1; s <= 200; s++) for (let i = 1; i <= 50; i++) if (giantAt(s, i)) n++;
  expect(n / 10000).toBeGreaterThan(0.68); expect(n / 10000).toBeLessThan(0.72);
});
test('giant and its headlands stay inside the cell', () => {
  for (let s = 1; s <= 100; s++) for (let i = -10; i <= 10; i++) {
    const g = giantAt(s, i); if (!g) continue;
    expect(g.x0 - 600).toBeGreaterThanOrEqual(i * 3000); expect(g.x1 + 600).toBeLessThanOrEqual((i + 1) * 3000);
    expect(g.x1 - g.x0).toBeGreaterThanOrEqual(900); expect(g.x1 - g.x0).toBeLessThanOrEqual(1600);
    expect(g.deckY).toBeGreaterThanOrEqual(90); expect(g.deckY).toBeLessThanOrEqual(140);
  }
});
```

Expected-value reasoning: a simpler hash was probed and gave 60% giants. The hash below gave 69.8% over these exact 10,000 cells. The largest bridge leaves 700 m each side, so a 600 m margin always fits.

- [x] **Step 4:** Run `npm test`. Expected: FAIL, modules missing.

- [x] **Step 5:** Implement. The hash body is fixed because the tests pin it:

```ts
export function hash(seed: number, a: number, b: number, c: number): number {
  let h = 0x9e3779b9;
  for (const v of [seed, a, b, c]) {
    let k = Math.imul(v | 0, 0xcc9e2d51); k = (k << 15) | (k >>> 17);
    h ^= Math.imul(k, 0x1b873593); h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0xe6546b64) | 0;
  }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
```

`giantAt` draws `hash(seed, cell, k, 1)`: `k=0` presence, `1` length, `2` deck height, `3` centre offset of up to `(cell - length) / 2 - 620` either way, `4` `z` within ±40, `5` bay depth. `noise2` uses `hash(seed, i, j, channel)`.

- [x] **Step 6:** Run `npm test` and `npm run typecheck`. Expected: PASS, no errors. Commit `feat(lonely-coast): seeded giant placement`.

---

### Task 2: Land shaped around giants

**Files:** Create `src/world/terrain.ts`; test `test/terrain.test.ts`.

**Interfaces, produces:**

```ts
interface Terrain { giant(cell: number): Giant | null; shore(x: number): number; ridgeWidth(x: number): number;
                    height(x: number, z: number): number; slopeDeg(x: number, z: number): number }
createTerrain(seed: number): Terrain   // caches giants in a Map; slopeDeg uses 0.5 m central differences
```

- [x] **Step 1:** Write failing tests over seeds 1 to 20, cells -6 to 6:

| Test | Assertion |
|---|---|
| bridge ends meet land | `height(x0, z)` and `height(x1, z)` equal `deckY` within 1e-6 |
| shore route is walkable | `slopeDeg(x, shore(x) - 120) < 40` for every 5 m of `x` |
| headland can be climbed | from each end, over 580 m outward, path `z = mix(g.z, shore(X) - 120, smooth(0, 0.3, t))` has `slopeDeg < 40` |
| ridge blocks | for every 100 m of `x`, some `d` in 0..250 has `slopeDeg(x, shore(x) - ridgeWidth(x) - d) > 40` |
| bridge crosses water | `height(x, g.z) < 0` for more than 75% of `x0..x1` |
| no seam at cell borders | heights 1e-6 m either side of `i * 3000` differ by less than 1e-4, `z` from -1500 to 500 |
| visit order is irrelevant | a fresh terrain queried in reverse order gives identical heights |
| far positions work | at cells -1000 and 1000, heights are finite and the route test passes |

Expected-value reasoning, probed over 40 seeds and 13 cells each: steepest route 25.6°, steepest climb 25.0°, gentlest ridge 59.5°, least water 83.5%, end error 0, border difference 0.0000016 m.

- [x] **Step 2:** Run `npm test -- terrain`. Expected: FAIL, module missing.

- [x] **Step 3:** Implement exactly this formula, with numbers read from `CONFIG` where it has them:

```ts
shore(x):  b = 60 * noise2(seed, 2, x / 900, 0);  no giant: return b
           k = smooth(x0-600, x0-300, x) * (1 - smooth(x1+300, x1+600, x))
           bay = smooth(x0+20, x0+250, x) * (1 - smooth(x1-250, x1-20, x))
           return mix(b, g.z + 40, k) - g.bayDepth * bay
ridgeWidth(x) = 550 + 150 * noise2(seed, 3, x / 1100, 0)
height(x, z):  d = shore(x) - z;  if (d <= 0) return -25 * smooth(0, 150, -d)
           h = 4 + 22 * smooth(0, w, d)
             + (10 * noise2(seed, 4, x/500, z/500) + 2 * noise2(seed, 5, x/90, z/90)) * smooth(20, 150, d)
           h = max(h, 2.5)
           giant: r = distance to nearer of (x0, z), (x1, z);  h = mix(h, deckY, 1 - smooth(50, 500, r))
           h += 300 * smooth(0, 250, d - w)
           return h * smooth(0, 30, d)
```

- [x] **Step 4:** Run `npm test` and `npm run typecheck`. Expected: PASS. Commit `feat(lonely-coast): coast shaped around giants`.

---

### Task 3: Whole bridge, then ruin

**Files:** Create `src/world/bridge.ts`, `src/world/world.ts`; test `test/bridge.test.ts`.

**Interfaces, produces:**

```ts
interface Span { xa: number; xb: number; present: boolean; arch: boolean; parapetSea: boolean; parapetLand: boolean }
interface Pier { x: number; baseY: number; topY: number; standing: boolean }
interface Bridge { giant: Giant; spans: Span[]; piers: Pier[] }      // piers[k] sits between spans[k] and spans[k+1]
wholeBridge(g: Giant, t: Terrain): Bridge
ruinBridge(seed: number, b: Bridge): Bridge                          // returns a new object
// world.ts: cached facade
interface World extends Terrain { seed: number; bridge(cell: number): Bridge | null }
createWorld(seed: number): World
```

- [x] **Step 1:** Write failing tests over seeds 1 to 50, cells -6 to 6:
  - `whole bridge has no holes`: spans touch end to end from `x0` to `x1`; all present; all piers standing; `piers.length === spans.length - 1`; span lengths between 70 and 90.
  - `every pier starts below ground`: `baseY <= height(pier.x, g.z) - 5`.
  - `standing piers reach the deck`: `topY === deckY - 6`.
  - `no span floats`: each present span has land (first or last span) or a standing pier at both ends.
  - `broken piers are shorter`: when not standing, `topY < deckY - 6` and `topY > baseY`.
  - `some bridges can be crossed and some cannot`: share with every span present is between 0.5 and 0.7.
  - `first two and last two spans survive`.
  - `ruin does not change its input`, and is identical on a second run.

Expected-value reasoning: `round(L / 80)` gives 11 to 20 spans of about 76 to 84 m. Gap chance 0.4 leaves about 0.6 whole.

- [x] **Step 2:** Run `npm test -- bridge`. Expected: FAIL.

- [x] **Step 3:** Implement. One gap of 1 to 3 neighbouring spans, chosen from spans 2 to n-3. Only piers strictly inside the gap (both neighbours missing) fall, leaving a stump 20 to 70% of full height. Each parapet is missing with chance 0.35 and each arch with 0.15. Draw random values from `hash(seed, cell, index, channel)` with channels 10 and up.

- [x] **Step 4:** Run `npm test` and `npm run typecheck`. Expected: PASS. Commit `feat(lonely-coast): bridges built whole then ruined`.

---

### Task 4: First-person walker

**Files:** Create `src/player/walker.ts`; test `test/walker.test.ts`.

**Interfaces, produces:**

```ts
interface Walker { x: number; y: number; z: number; vy: number; grounded: boolean; safe: { x: number; y: number; z: number } }
interface Move { forward: number; right: number; yaw: number; speed: number }   // forward/right -1..1; yaw 0 faces -z, Three.js convention
spawn(world: World): Walker & { yaw: number }
surfaceAt(world: World, x: number, z: number, feetY: number): number             // highest of land and deck at or below feetY + 0.5
stepWalker(world: World, w: Walker, move: Move, dt: number): Walker
```

Rules:
- `spawn`: cell 0, `x = x0 + 0.3 * length`, `z = shore(x) - 60`, yaw facing `(x1, g.z)`.
- Clamp `dt` to 0.05 s. Split horizontal movement into pieces of at most 0.25 m. Diagonal input is not faster.
- A rise onto land with `slopeDeg > 40` is refused. Going down is always allowed.
- Standing parapets, and piers while the feet are below `topY`, block. When blocked, try the `x` part alone, then the `z` part.
- Grounded and surface within 0.5 m below the feet: follow it. Otherwise fall with gravity 20.
- `safe` updates only when grounded, `y > 1`, and the surface 3 m away on all four sides is within 3 m of the feet.
- Feet below `y = -1`: return to `safe` with zero speed.

- [x] **Step 1:** Write failing tests:

| Test | Assertion |
|---|---|
| spawn sees the bridge | seeds 1 to 40: straight lines from the eye to 21 deck points 1 m above the deck are clear of land for at least 80% |
| walking speed | on flat ground, 1 s at speed 3 moves 3 m ± 0.1; diagonal is the same |
| can cross a whole bridge | from `(x0 - 10, g.z)` heading `+x` at speed 40 reaches `x1 + 10`, with `y` within 0.5 of `deckY` while on the deck |
| walks under the deck | feet at land height below the deck: `surfaceAt` returns land |
| broken span returns to safety | walk off a gap; within 15 s the player is grounded, and the safe point is at least 2.5 m from the gap edge |
| ridge stops the player | heading `-z` for 5 minutes at speed 7 never passes `shore(x) - ridgeWidth(x) - 250` |
| long frame | `dt = 30` moves at most `speed * 0.05` and never ends below the surface |
| standing parapet blocks, missing one does not | walk toward `+z` on a span of each kind |

Expected-value reasoning: spawn view was probed at 85.7% clear in the worst of 520 cells.

- [x] **Step 2:** Run `npm test -- walker`. Expected: FAIL.
- [x] **Step 3:** Implement the rules above.
- [x] **Step 4:** Run `npm test` and `npm run typecheck`. Expected: PASS. Commit `feat(lonely-coast): first-person walker`.

---

### Task 5: Walkable land, sea and haze

**Files:** Create `index.html`, `src/main.ts`, `src/player/input.ts`, `src/render/stage.ts`, `src/render/land.ts`, `src/render/sea.ts`; test `test/options.test.ts`, `test/land.test.ts`.

**Interfaces, produces:**

```ts
// input.ts
createInput(canvas: HTMLCanvasElement): { yaw: number; pitch: number; forward: number; right: number; run: boolean }
// stage.ts
createStage(canvas): { renderer; scene; camera; root: THREE.Group; origin: { x: number }; follow(eye): void }
// land.ts
landGrid(world, x0, z0, size, step): { positions: Float32Array; normals: Float32Array; colors: Float32Array; indices: Uint32Array }
createLand(world, root): { update(x: number, budget: number): void; dispose(): void }
// main.ts
parseOptions(query: string): { seed: number; x?: number; z?: number; yaw?: number; pitch?: number }
```

- [x] **Step 1:** Write failing tests. `parseOptions('?seed=abc')`, `('?seed=')` and `('')` all give seed 1; `('?seed=42&x=-3000000')` gives 42 and -3000000. `landGrid` vertices are local to `(x0, z0)` and equal `world.height`; two neighbouring grids share identical edge heights and normals, also at `x0 = -3000000`.
- [x] **Step 2:** Run `npm test`. Expected: FAIL on the new files.
- [x] **Step 3:** Implement land. Chunks are 500 m, covering `z` -1500 to 500 and `x` within 5000 m. Grid step by distance: 5 m under 750, 10 under 1500, 25 under 3000, otherwise 50. Each chunk has a 20 m skirt to hide cracks. Build nearest first, at most one chunk per frame after the first screen; dispose chunks out of range. Colour by slope and height: green meadow, cream rock above 35°, pale sand under 2 m.
- [x] **Step 4:** Implement stage and sea. `origin.x` snaps to multiples of 1000 m near the player; `root.position.x = -origin.x`, and the camera uses `x - origin.x`. Fog is `FogExp2`, density 0.00035, in the horizon colour. Sky is a gradient dome with a low sun over the sea, about 25° high. One directional light has a 2048 shadow map covering 200 m around the player. The sea is one plane following the camera, turquoise in shallow water and deep blue beyond, with moving ripples and sun glitter; ripple phase must not jump when `origin` shifts. Camera near 0.3, far 9000.
- [x] **Step 5:** Implement input and loop. Click locks the mouse and removes the hint `Click to walk. WASD, Shift to run.` Window blur, hidden tab or lost mouse lock clears held keys. Pitch is limited to ±85°.
- [x] **Step 6:** Run `npm test`, `npm run typecheck`, `npm run build`. Expected: all pass.
- [x] **Step 7:** Run `npm run dev` and look at `?seed=1` and `?seed=1&x=-3000000`. Expected: meadow, sea, haze; no holes, cracks, shoreline flicker or jitter; no console errors. If the distant shore flickers, enable `reversedDepthBuffer` on the renderer. Hold W, switch window, return: the player stands still. Commit `feat(lonely-coast): walkable coast with sea and haze`.

---

### Task 6: Draw the bridges

**Files:** Create `src/render/bridges.ts`; modify `src/main.ts`; test `test/bridge-mesh.test.ts`.

**Interfaces:** Consumes `Bridge`, `World`, `Stage.root`. Produces `bridgeGeometry(b: Bridge): THREE.BufferGeometry` (local to `(x0, 0, z)`) and `createBridges(world, root): { update(x: number): void; dispose(): void }`.

- [x] **Step 1:** Write failing tests: no triangle centre lies inside the deck volume of a missing span; geometry bounds stay within the bridge length and 24 m width; no `NaN`; the highest point is `deckY + 1.4` when any parapet stands.
- [x] **Step 2:** Run `npm test -- bridge-mesh`. Expected: FAIL.
- [x] **Step 3:** Implement. Deck slab per present span. Between supports, a semicircular arch with filled sides, radius `(span length - 14) / 2`. Pier boxes 14 m by 24 m, with a slightly wider foot and top band. Parapet walls where present. Jagged ends on stumps and gap edges by moving end vertices up to 2 m with `hash`; inward only at gap edges, so collision and picture agree. Pale stone with darker, greener vertex colours near the water and on top edges. Keep every bridge within 5000 m loaded.
- [x] **Step 4:** Run `npm test`, `npm run typecheck`. Expected: PASS.
- [x] **Step 5:** Look at `?seed=1` to `?seed=5` from spawn, from under an arch and from the deck. Expected: piers enter the water, no floating span, feet meet the deck, the far end fades into haze. Commit `feat(lonely-coast): giant ruined bridges`.

---

### Task 7: Grass, flowers, trees and rocks

**Files:** Create `src/world/scatter.ts`, `src/render/plants.ts`; modify `src/main.ts`; test `test/scatter.test.ts`.

**Interfaces, produces:**

```ts
type Kind = 'grass' | 'flower' | 'tree' | 'rock'
interface Item { x: number; y: number; z: number; scale: number; turn: number; tint: number }
scatterTile(world: World, kind: Kind, tx: number, tz: number): Item[]
createPlants(world, root): { update(x: number, z: number): void; dispose(): void }
```

| Kind | Tile | Tries per tile | Drawn within | Height |
|---|---|---|---|---|
| grass | 20 m | 800 | 80 m | 0.3 to 0.6 m |
| flower | 20 m | 60, only where patch noise > 0.2 | 80 m | 0.2 to 0.4 m |
| tree, cypress shape | 200 m | 12, only where patch noise > 0 | 1500 m | 8 to 16 m |
| rock | 100 m | 6 | 600 m | 0.4 to 2.5 m |

- [x] **Step 1:** Write failing tests: items lie inside their tile, sit at `world.height` within 1e-6, have `y > 2.5` and slope under 30° (rocks under 40°); no tree within 30 m of a bridge line or on the first 60 m around a bridge end; same tile twice is identical; scale stays in the table's height range.
- [x] **Step 2:** Run `npm test -- scatter`. Expected: FAIL.
- [x] **Step 3:** Implement scatter, then one `InstancedMesh` per kind, refilled only when the player enters a new tile. Grass and flowers sway slightly and shrink to nothing at the edge of their range, so they do not pop.
- [x] **Step 4:** Run `npm test`, `npm run typecheck`. Expected: PASS.
- [x] **Step 5:** Walk 200 m at `?seed=1`. Expected: no popping ring, no plant floating or buried, bridge still dominates the view. Commit `feat(lonely-coast): meadow plants and rocks`.

---

### Task 8: Test panel, full check, owner gate

**Files:** Create `src/debug.ts`, `docs/explorations/lonely-coast/README.md`; modify `src/main.ts`.

- [x] **Step 1:** Add the panel with plain HTML, hidden until the backquote key: seed field, fast movement (40 m/s), next giant, position, frame rate. `Next giant` places the player as `spawn` does, in the next cell with a giant; extend `spawn(world, cell = 0)` and test it for a non-zero cell.
- [x] **Step 2:** Run `npm test`, `npm run typecheck`, `npm run build`. Record the actual test count.
- [x] **Step 3:** Runtime checklist, each observed in the browser:
  - [x] Three cells crossed in fast mode without seam, hole or jitter
  - [x] Shore route followed around one bay (scripted, fast movement)
  - [x] One whole bridge crossed; one broken bridge fallen from, then returned to safe ground
  - [x] 60 fps at 1080p at spawn and on a deck; if lower, reduce grass first
  - [x] No text on screen while walking
  - [ ] Mouse look: PENDING, headless Chrome refuses pointer lock
- [x] **Step 4:** Write the README: purpose, link to spec and plan, how to run, what was observed, open points. Add a memory entry and index line following the repo's existing format. Commit `docs(lonely-coast): hub and runtime results`.
- [ ] **Step 5: OWNER GATE.** The owner walks for about ten minutes and answers: does it feel lonely and small? Do not tick for the owner. Yes opens more giant types. No means tuning spacing, scale, haze or light before adding content.
