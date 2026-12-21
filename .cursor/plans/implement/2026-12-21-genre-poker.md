# Genre Poker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline, per project rule `subagent-policy.md`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Never change an expected value to make a test pass. If a "replace this exact text" anchor is not found, STOP and report.

**Goal:** A playable Genre Poker game (`game.html`) that reads the research data from a shared `data.js`, with research page behaviour unchanged.

**Architecture:** Data objects move out of `index.html` into plain-script `data.js`; card-feel CSS/JS move into `feel.css`/`feel.js`. A pure engine `poker.js` (global `PK`, no DOM) does deck, detection, scoring, rounds; `game.html` draws it with the shared feel. Node tests load the plain scripts into a `vm` context.

**Tech Stack:** Static HTML/CSS/vanilla JS (no modules, no fetch), Node 24 `node:test` + `node:vm`, headless Chrome smoke.

**Spec:** `.cursor/plans/design/2026-12-21-genre-poker.md`

## Global Constraints

- Plain `<script src>` only; no ES modules, no `fetch`. Both pages must work from `file://` and from `serve.cmd` (port 8771).
- `index.html` behaviour unchanged: research smoke stays **63/63** with `--virtual-time-budget=250000`.
- No Balatro art, font, frames, card or hand names. Hand names: Pair, Era, Same Verb, Same Doom, Family, Bridge, Typical Flush.
- Mults: Pair 2, Era 2, Same Verb 3, Same Doom 3, Family 4, Bridge 5, Typical Flush 6. Right call x2.
- Round: 4 plays, 3 discards, hand 8, select up to 5. Targets 150 / 300 / 500. Round 3 has a blind rule.
- Chips per card: 10 + 5 × unique `[[word]]` links in its `t`, `info.loop`, `info.why`.
- Era window 5 years (max − min ≤ 5). Bridge needs 3+ mixes.
- No quiz UI: no question prompts, no right/wrong screens, no lives.
- Edit files with Edit/Write or a Node script; no PowerShell `IndexOf` splicing (it deleted page content before; see playbook v3.38).
- Baseline commit `550901a`. Commit per task on `research/game-product`; no push.

## Review Focus

1. Play with 1 card selected: no pattern possible; should score plain chips, call wrong shows "No link". Pinned in Task 3 test `single card`.
2. Call a type that is present but not best: counts as right for the called type. Pinned in Task 3 `lesser call`.
3. Blind zeroes every selected card: total 0, no crash, round continues. Pinned in Task 3 `blind all zero`.
4. Opened from `file://`: game loads data and deals. Pinned in Task 5 runtime checklist and Task 4 check-index.
5. Play/Discard clicked with nothing selected or 0 left: buttons disabled, state unchanged. Pinned in Task 3 `guards` and Task 4 smoke.

---

### Task 0: Baseline

- [ ] **Step 1:** `git log -1 --oneline` shows `550901a`; `git status --short` shows only the design and this plan.
- [ ] **Step 2:** `node docs/game-product/tools/check-index.mjs` → OK.
- [ ] **Step 3:** Start `serve.cmd` server, run `chrome --headless=new --virtual-time-budget=250000 --dump-dom http://127.0.0.1:8771/tools/smoke.html` → **63/63**. Record both.

### Task 1: Extract `data.js` and add `FAMILY`

**Files:**
- Create: `docs/game-product/data.js`
- Modify: `docs/game-product/index.html` (lines 276–2276 data blocks, plus `<script src="data.js"></script>` before the inline script)
- Modify: `docs/game-product/tools/check-index.mjs` (parse `data.js` too; data checks read it)
- Test: `docs/game-product/tools/poker.test.mjs` (create; data part)

**Interfaces:**
- Produces globals in `data.js`: `WORDS SRC_C WGROUPS SRC_GENRE G SOLO MIX COMPARE SUB GENRE_MORE GENRE_TABS PAL ICON WICON pix` (moved verbatim, plus the `Object.assign`/merge of `SOLO` into `G[k].info` if it runs at load), and new:
  `FAMILY = {<genreKey>: {verb: "Combat"|"Build"|"Mind"|"Story"|"Body"|"Social", doom: "Death"|"Defeat"|"Collapse"|"Soft"}}` for all 19 keys, values from spec section 5.2.
- Test helper in `poker.test.mjs`: `load(...files)` → `vm` context with those files run in order (read with `fs`, `vm.runInContext`). Top-level `const` does not land on the context; append `;globalThis.X=X` lines in the loader for each name listed above plus `PK`.

- [ ] **Step 1: Failing test** `FAMILY covers all genres`:
```js
const c = load("data.js");
assert.deepEqual(Object.keys(c.FAMILY).sort(), Object.keys(c.G).sort());
assert.deepEqual(c.FAMILY.rhythm, {verb:"Body", doom:"Collapse"});
assert.deepEqual(c.FAMILY.rpg, {verb:"Story", doom:"Death"});
const doomCount = Object.values(c.FAMILY).reduce((m,f)=>(m[f.doom]=(m[f.doom]||0)+1,m),{});
assert.deepEqual(doomCount, {Death:7, Defeat:5, Collapse:4, Soft:3});
assert.equal(c.MIX.hades.info.studio, "Supergiant Games");
```
- [ ] **Step 2:** `node --test docs/game-product/tools/poker.test.mjs` → FAIL (no `data.js`).
- [ ] **Step 3:** Move the blocks with a Node script that cuts by exact start/end markers (`const WORDS={` … end of `const SUB={…};`, `GENRE_MORE`, `GENRE_TABS`, `PAL`, `ICON`, `WICON`, `wicon`, `pix`), keeps helpers that need the DOM (`kw`, `fmt`, `$`) in `index.html`, and asserts the moved text length equals the removed length. Add `FAMILY`.
- [ ] **Step 4:** Update `check-index.mjs`: syntax-check `data.js`; run data-structure checks on `data.js` + inline script text joined.
- [ ] **Step 5:** test PASS; check-index OK; research smoke **63/63**.
- [ ] **Step 6:** Commit `refactor(game-product): move data to data.js, add FAMILY`.

### Task 2: Extract `feel.css` and `feel.js`

**Files:**
- Create: `docs/game-product/feel.css`, `docs/game-product/feel.js`
- Modify: `docs/game-product/index.html`

**Interfaces:**
- `feel.js` globals: `tone(f1,f2,dur,type,vol,delay)`, `sfx` (object of sound fns), `muted` setter via `setMuted(bool)`, `jolt(el,cls)`, `shakeApp(cls)` (uses `document.getElementById("app")` at call time, not a captured const), `floatText(txt,el)`, `faceHTML(p)`, `tipHTML(title,body,tag,tagStyle)`, `wait(ms)`.
- `feel.css`: `.card` face, tilt/bob/lift/pop/shake keyframes, `.kw` word chip, background swirl, reduced-motion rules. Page layout stays in `index.html`.

- [ ] **Step 1:** Read each listed function; list every outer variable it touches. Any DOM const captured at load (`app`, `muted`) becomes a lookup or setter. Write the list in the commit body.
- [ ] **Step 2:** Move with the same marker-script method as Task 1. `index.html` loads `feel.css`, `data.js`, `feel.js`, then inline script.
- [ ] **Step 3:** check-index OK (syntax-check `feel.js`); research smoke **63/63**; open page over 8771 and hover/select one card: tilt, pop, sound work.
- [ ] **Step 4:** Commit `refactor(game-product): share card feel in feel.js/feel.css`.

### Task 3: Engine `poker.js`

**Files:**
- Create: `docs/game-product/poker.js`
- Test: `docs/game-product/tools/poker.test.mjs`

**Interfaces (all on global `PK`, pure, no DOM):**
- `PK.HANDS`: `[{id:"pair",name:"Pair",mult:2},{id:"era",name:"Era",mult:2},{id:"verb",name:"Same Verb",mult:3},{id:"doom",name:"Same Doom",mult:3},{id:"family",name:"Family",mult:4},{id:"bridge",name:"Bridge",mult:5},{id:"flush",name:"Typical Flush",mult:6}]`
- `PK.deck(): string[]` — genre keys with `G[k].info` + mix keys with `MIX[k].info`.
- `PK.isTypical(k)`, `PK.genres(k): string[]`, `PK.year(k): number`, `PK.name(k): string`, `PK.words(k): string[]` (unique `[[w]]`), `PK.chips(k, rule?): number` (0 if blind excludes the card).
- `PK.verbs(k)`, `PK.dooms(k)`: `Set` of families from `FAMILY` of each genre.
- `PK.detect(keys, rule?): {id, mult, cards:string[], link:string}[]` — one best instance per hand type present. `link` is human text: shared genre name, family name, year span, or bridge chain of genre names.
- `PK.best(keys, rule?)` — highest mult; tie → more cards, then later in `HANDS`. `null` if none.
- `PK.score(keys, call, rule?): {pattern, scored:string[], called:"right"|"wrong"|"none", chips, mult, total}`:
  - `call===null`: pattern = best; total = chips(pattern cards) × mult; no pattern → plain sum × 1.
  - `call` present in `detect`: that pattern; total = chips × mult × 2; `called:"right"`.
  - `call` not present: total = chips of all selected × 1; `pattern` = best (for reveal); `called:"wrong"`.
- `PK.RULES`: `[{id:"zeroGenre"}, {id:"before2010"}, {id:"noEra"}]`; `zeroGenre` gets `genre` at round start.
- `PK.rng(seed)` mulberry32. `PK.newRun(seed): State`; `State = {round:1..3, target, plays, discards, score, hand:string[], pile:string[], rule|null, phase:"play"|"won"|"over"|"done", found:string[], calls:{right,total}}`.
- `PK.discard(state, sel)`, `PK.play(state, sel, call) → score result`; both return `false` and change nothing when `sel` empty, >5, not in hand, or count left is 0. `PK.nextRound(state)` after `won`; after round 3 won → `done`.

Detection algorithms the signatures do not fix:
- Bridge: mixes only; try orderings of 3–5 selected mixes; valid when each neighbour pair shares exactly one genre and the chain's distinct genres = mixes + 1. Keep the longest.
- Flush: for each typical card g, ≥2 selected mixes containing g → cards = typical + those mixes (max 4).
- Family: genre shared by ≥3 cards (all of them in `cards`). Pair: any genre shared by ≥2 cards (pick the genre with most cards, then the higher chip pair).
- Verb/Doom: family shared by ≥3 cards. Era: largest subset of ≥3 with year span ≤5.
- `noEra` removes `era` from `detect`. Excluded cards (chips 0 under blind) still count for patterns.

- [ ] **Step 1: Failing tests** (load `data.js`, `poker.js`):
```js
test("chips", () => { assert.equal(PK.chips("hades"), 45); });
test("flush beats family", () => { const s=PK.score(["rogue","hades","intothebreach"],null); assert.equal(s.pattern.id,"flush"); assert.equal(s.mult,6); });
test("bridge", () => { const b=PK.best(["hades","intothebreach","frostpunk"]); assert.equal(b.id,"bridge"); assert.equal(b.cards.length,3); });
test("same verb only", () => { const d=PK.detect(["platform","rhythm","horror"]).map(x=>x.id); assert.deepEqual(d,["verb"]); });
test("same doom only", () => { const d=PK.detect(["action","imsim","rpg"]).map(x=>x.id); assert.deepEqual(d,["doom"]); });
test("era only", () => { const d=PK.detect(["sim","strat","shoot"]).map(x=>x.id); assert.deepEqual(d,["era"]); });
test("pair", () => { assert.equal(PK.best(["hades","tlou"]).id,"pair"); });
test("right call doubles", () => { const k=["hades","tlou"],s=PK.score(k,"pair"); assert.equal(s.total,(PK.chips("hades")+PK.chips("tlou"))*2*2); assert.equal(s.called,"right"); });
test("wrong call plain sum", () => { const k=["hades","tlou"],s=PK.score(k,"bridge"); assert.equal(s.total,PK.chips("hades")+PK.chips("tlou")); assert.equal(s.called,"wrong"); assert.equal(s.pattern.id,"pair"); });
test("lesser call", () => { const s=PK.score(["rogue","hades","intothebreach"],"family"); assert.equal(s.called,"right"); assert.equal(s.mult,4); });
test("single card", () => { const s=PK.score(["hades"],"pair"); assert.equal(s.pattern,null); assert.equal(s.total,45); });
test("blind all zero", () => { const s=PK.score(["hades","tlou"],null,{id:"zeroGenre",genre:"action"}); assert.equal(s.total,0); });
test("before2010", () => { assert.equal(PK.chips("hades",{id:"before2010"}),0); assert.ok(PK.chips("portal",{id:"before2010"})>0); });
test("noEra", () => { assert.equal(PK.detect(["sim","strat","shoot"],{id:"noEra"}).length,0); });
test("guards", () => { const s=PK.newRun(1),h=[...s.hand]; assert.equal(PK.play(s,[],null),false); assert.equal(PK.discard(s,h.slice(0,6)),false); assert.deepEqual(s.hand,h); });
test("run flow", () => { const s=PK.newRun(1); assert.equal(s.hand.length,8); assert.deepEqual([s.plays,s.discards,s.target],[4,3,150]); PK.discard(s,s.hand.slice(0,2)); assert.equal(s.discards,2); assert.equal(s.hand.length,8); });
test("round 3 has rule", () => { const s=PK.newRun(1); s.round=2; s.phase="won"; PK.nextRound(s); assert.equal(s.round,3); assert.ok(s.rule); assert.equal(s.target,500); });
```
Expected-value reasoning:
- `chips("hades")=45`: Hades `why` links 7 unique words (fail state, skill ceiling, synergy, build, core loop, arc, meta-progression); `t` and `loop` have none. 10 + 5×7.
- Flush: Isaac (typical Roguelike) + Hades and Into the Breach (both contain rogue). Family (3 rogue) also fires at ×4, so flush ×6 wins.
- Bridge: action+rogue, rogue+strat, strat+sim → 4 distinct genres = 3 mixes + 1. No genre on all 3, verb families Body 2 and Mind 2, doom families Death 2 and Defeat 2, so the only rivals are Pair and Era (2020/2018/2018) at ×2.
- Verb only: Mario Wonder, osu!, Silent Hill 2 are all Body; years 2023/2007/2001; dooms Death, Collapse, Death; genres distinct.
- Doom only: DMC5, Dishonored, Witcher 3 are all Death; verbs Combat, Mind, Story; years 2019/2012/2015 (span 7).
- Era only: Stardew, Civ VI, DOOM all 2016; verbs Build, Mind, Combat; dooms Soft, Defeat, Death.
- Pair: Hades and The Last of Us share action.
- Single card: no pattern, chips 45 × 1, call wrong.
- Blind: both cards have the action genre → chips 0.
- Hades 2020 ≥ 2010 → 0; Portal 2007 counts.
- [ ] **Step 2:** Run → FAIL (`PK` undefined).
- [ ] **Step 3:** Implement `poker.js` per Interfaces.
- [ ] **Step 4:** Run → all PASS. Add `poker.js` syntax check to `check-index.mjs`.
- [ ] **Step 5:** Commit `feat(game-product): Genre Poker engine`.

### Task 4: `game.html` UI and smoke

**Files:**
- Create: `docs/game-product/game.html`, `docs/game-product/tools/game-smoke.html`
- Modify: `docs/game-product/tools/check-index.mjs` (game.html exists, loads `data.js feel.js poker.js`, inline script parses)

**Interfaces:**
- Consumes `PK.*` (Task 3), `faceHTML tipHTML sfx jolt shakeApp floatText wait` (Task 2), `G MIX WORDS` (Task 1).
- DOM ids used by smoke: `#hand` (8 `.card` with `data-k`), `#calls` (8 `.call` buttons with `data-id` = 7 hand ids + `none`), `#play`, `#discard`, `#score`, `#target`, `#plays`, `#discards`, `#round`, `#rule`, `#reveal`, `#summary`, `#home` link to `index.html`.

Layout (Claude's call, from spec):
```
[Round 1/3  Target 150  Score 0]   [rule pill on round 3]
[reveal area: played cards lift, link text floats]
[call bar: Pair x2 | Era x2 | ... | No call]
[hand: 8 cards fanned]     [Play (4)] [Discard (3)]
```
- Hover card: tooltip with genres (coloured `kw`), words, `t`. Click toggles select (max 5). Call chip toggles; default "No call".
- Play: cards fly to reveal; scoring cards lift; link text (`pattern.link`) floats; chip and mult count up; "Called it!" pop + `sfx` on right; on wrong, plain sum and line "It was <Hand>: <link>" (or "No link"). Clicking a revealed card shows its info (reuse info panel markup if simple; else open `index.html#<key>` in new tab — builder's call).
- Round won: pop, Next button. Over/done: `#summary` with patterns found, calls right/total, genre pairs seen.
- Play/Discard disabled when selection empty or count 0.

- [ ] **Step 1: Failing smoke** `game-smoke.html` (iframe `../game.html`, same style as `smoke.html`): hand has 8 cards; Play disabled with none selected; select 2 cards + call `none` + Play → `#plays` 3 and `#score` > 0 or reveal shows "No link"; Discard 1 → `#discards` 2 and hand back to 8; `#calls .call` count 8; `#home` href ends `index.html`.
- [ ] **Step 2:** Run headless on 8771 → FAIL.
- [ ] **Step 3:** Build `game.html`.
- [ ] **Step 4:** Game smoke all PASS; research smoke **63/63**; check-index OK; `node --test` PASS.
- [ ] **Step 5:** Commit `feat(game-product): Genre Poker page`.

### Task 5: Home link and runtime checklist

**Files:**
- Modify: `docs/game-product/index.html` (home: a "Play" deck card linking to `game.html`)
- Modify: `docs/game-product/tools/smoke.html` (assert the link; expected count becomes **64**, deliberately)
- Modify: `memory/2026-12-21-game-product-research-session.md`, `CLAUDE.md` index line (state + pointers)

- [ ] **Step 1:** Add smoke test for the Play link → FAIL, then add card → **64/64**.
- [ ] **Step 2: Runtime checklist** (tick only when observed; else PENDING with reason):
  - [ ] `game.html` opened as `file://` deals and plays a hand.
  - [ ] Over 8771: tilt, pop, sound on select and score.
  - [ ] Right call shows "Called it!"; wrong call shows the real hand and link.
  - [ ] Round 3 shows its rule pill and the rule changes scoring.
  - [ ] Summary appears after run over and after winning round 3.
  - [ ] Owner plays one run and says whether finding links felt fun (owner only).
- [ ] **Step 3:** Commit `feat(game-product): link Genre Poker from home`.
