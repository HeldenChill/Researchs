# Pixel board life, hybrids and cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Do not spawn subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `breach-trees.html` shows trees growing, dying, rooting and breeding, carries real hybrids in three looks, and is played with cards and seeds.

**Architecture:** `breach.js` keeps the board, the clock and the cues. Trees and icons move into their own files. New files hold one job each: gene origins, card rules, life pictures, card pictures. Births come from the simulator through `scoring.js`.

**Tech Stack:** Canvas 2D, DOM, esbuild, Puppeteer, easings from `@motion-canvas/core`. No new dependency.

**Spec:** [design](../design/2026-12-24-pixel-board-cards-life-hybrids.md)

## Files in `prototypes/keycap-flat`

```mermaid
flowchart TD
  subgraph Rules
    TR[true-rules.js] --> GE[genes.js]
    GE --> SC[scoring.js]
    HA[hand.js]
  end
  subgraph Pictures
    PT[pixel-trees.js]
    IC[icons.js]
    LI[life.js]
    CA[cards.js]
  end
  SC --> BR[breach.js]
  HA --> BR
  PT --> LI
  PT --> CA
  IC --> CA
  LI --> BR
  CA --> BR
```

## Global Constraints

- No change in `prototypes/forestbloom-sim`, in the grove demo's pictures or in the nine score looks. +1,353 and +298 on the first board stay.
- One visual, one meaning: size is age, color is family, place in a mixed cell is the rule part.
- Hand 3, cost 0, 1, 2, 3 per year, yield 1, life 8, breeding after age 4, rest 3 years.
- Reduced motion: result at once. Sound off: silent. Speed switch also sets card and seed flights.
- Edit `src/`, never the built page. No commit unless the owner asks.
- [CPU rule](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): short checks only, no sweeps.

## Review Focus

1. Skipping while seeds fly: each child is in the store once, board and score as if played to the end.
2. Undo after a paid planting: board, hand, spent seeds and score are back.
3. Not enough seeds: nothing is planted, the page says how many are missing.
4. Replay or another score look: no new cards, no second set of children.
5. Thirty seeds in the store at 390 px: the store scrolls, the page does not.

### Task 1: Trees and icons in their own files

**Files:** Create `src/pixel-trees.js`, `src/icons.js`. Modify `src/breach.js`. Test: `breach-check.mjs` and a picture comparison with the old build.

**Produces:** `pixel-trees.js`: `kinds, canvas, random, mix, sprite(key,paint), draw, bare, stump, coat, stageOf(age), stageNames, clusterOf(cell)->[{x,y,img}], FX, FY, OUT`. `icons.js`: `ICON, icon(g,name,cx,cy), marks, signOf(rule)->icon name`.

- [x] Move the code. `signOf` replaces the list `iconOf`: deadwood removal is `points`, other removal is `kill`, `add` to soil is `feed`.
- [x] Build old and new to the scratchpad, compare first picture, plan at cell 27 and card text. Expect identical.
- [x] Run `node breach-check.mjs`, expect OK.

### Task 2: Real hybrids and births

**Files:** Create `src/genes.js`, `genes-check.mjs`. Modify `src/true-rules.js`, `src/scoring.js`.

**Produces:**
- Cell or card: `{s,m,age,wait?,rest?,g?}`. `g={rule,tags,when,where,whom,fresh,parents}`. `s` gave does, `m` gave tags, `when`, `where`, `whom` are kinds too. `fresh` names a mutated part or is null.
- `true-rules.js`: `ruleOf(cell)`, `tagsOf(cell)`. `reachOf` uses them, and Birch and Willow rules use the filter.
- `genes.js`: `childOf(child,a,b)->card`, `origins(cell)->{does,when,where,whom,tags}`, `mixed(cell)->boolean`, `sentence(cell)->string`.
- `scoring.js`: `year(board,soil,seed,{breed}={})`. Steps gain `births:[{by:[i,j],card,forced}]`. `plant(board,soil,i,card,seed)` takes a kind number or a card.

- [x] Write `genes-check.mjs`:
  - 2,000 bred children: every part equals the part of the kind it is credited to, or is the one named in `fresh`. At most one `fresh`.
  - A child with Oak's timing and Fig's action: `origins` is `{does:6,when:0,...}`, and `year` kills and scores with it.
  - 60 random boards with hybrids: points, trees, stumps and store size equal the simulator's own `endSeason` with breeding on. Told parts add up through `story` and `flow`.
  - First board with `{breed:true}`: gained 298 and 3 births. Without the option: no births by board breeding.
  - `rest`: parents of a birth do not breed for the next two years.
- [x] Run it, expect a missing module error.
- [x] Build. A removal counts each victim's own age. An aura with roots reaches one cell around, as in the simulator.
- [x] Run `genes-check`, `scoring-check`, `tally-check`, expect OK.

### Task 3: Life in motion

**Files:** Create `src/life.js`. Modify `src/breach.js`. Test: `life-check.mjs`.

**Produces:** pure pictures of a time `u` from 0 to 1: `spring(u)->{sx,sy}`, `crumble`, `strangle`, `rot`, `sink`, `seedling` and `network(g,edges,depth,grown,middle)`. `breach.js`: cue `breed`, `grew[i]={at,was}`, `roots={edges,depth,at,off}`.

- [x] Write `life-check.mjs` on a stepped clock (16 ms per picture): after **Next year** the page passes through `strangle`, `rot`, `crumble`, `breed`, `grow` and `sink`, each lasts its length within 2 pictures, no picture jumps from old to new tree size without passing the low point, roots of Aspen cover more cells each 100 ms while pointed at and fewer after leaving, last picture equals the skipped one.
- [x] Run it, expect failure on the first missing motion.
- [x] Build. Deaths keep the order and texts of `story()`. Linden's births play before deaths, board births after them.
- [x] Look at snapshots of each motion at 25, 50 and 75%.

### Task 4: Three hybrid looks

**Files:** Modify `src/pixel-trees.js`, `src/breach.js`, `src/breach-page.html`.

**Produces:** `setHybrid(0|1|2)`, `hybridLooks=['Mixed cluster','Graft','Rule badges']`, `badges(g,cell,x,y)`. Dropdown `#mix`.

- [x] Add to `genes-check.mjs`: for 11 × 10 parent pairs a mixed cell has four places, and each place is drawn from the kind in `origins`.
- [x] Build and look at a sheet of 12 hybrids in three looks and three ages. Fix what cannot be told apart.
- [x] A pure tree and a color cross look the same in every look.

### Task 5: Card rules

**Files:** Create `src/hand.js`, `hand-check.mjs`.

**Produces:** immutable deck `{year,hand:[card|null],store:[card],plays,kept:[id]}`. `open(seed)`, `cost(deck)`, `payers(deck,id)->[id]`, `missing(deck,id)->number`, `spend(deck,id)->deck`, `keep(deck,id)->deck`, `turn(deck,children,seed)->deck`.

- [x] Write `hand-check.mjs`: costs 0, 1, 2; a played card is gone and not refilled; payers are the oldest, never the played or a kept card; `missing` counts pinned seeds as missing; `spend` with missing seeds returns the same deck; `turn` deals 3, adds children in order, resets cost; the old deck is unchanged.
- [x] Run, expect a missing module error. Build. Run, expect OK.

### Task 6: Cards, plates and demo

**Files:** Create `src/cards.js`. Modify `src/breach-page.html`, `src/breach.js`. Test: `cards-check.mjs`, `breach-check.mjs` (picks its trees in All trees).

**Produces:** `portrait(cell,w,h)->canvas`, `scene(cell)->{board,soil,at,hit}`, `demo(g,cell,ms)`, `parts(cell)->[{part,kind,icon,fresh}]`. Page: `#hand`, `#store`, `#cost`, `#deck` switch, `#card` with `#demo` and `#parts`, plates `#age`, `#total`, `#best`.

- [x] Write `cards-check.mjs`: play a hand card by click and by drag, by Q and Enter; second planting without seeds is refused with the number missing; with seeds the marked ones are gone; undo restores; replay changes no deck; skip during births; 30 seeds at 390 px. `scene` has a hit for every kind and 200 hybrids unless no kind can match.
- [x] Run, expect failure. Build. Run, expect OK.
- [x] Look at 1440, 1280 and 390 px.

### Task 7: Juice

**Files:** Modify `src/cards.js`, `src/breach.js`, `src/breach-page.html`.

**Produces:** `fly(node,from,to,ms,rate)->Promise`, used by thrown cards and seeds. `roll(from,to)` for the score.

- [x] Card lift and tilt, throw, dust ring at landing, dealt hand, seed flight into its slot, rolling score, shake of the cost pips when seeds are missing.
- [x] Extend `cards-check.mjs`: no flying node is left after skip, undo or replay. With reduced motion none is made. Sound off makes no tone.
- [x] Watch at ½×, picture every 60 ms, fix what hides the board.

### Task 8: Finish

- [x] Run all checks, no console errors, 390 px without sideways scroll.
- [x] Update the [session note](../../../memory/2026-12-24-forest-bloom-art-concepts-session.md) and its line in `CLAUDE.md` and `AGENTS.md`.
