# Game Product multi-game pairs Implementation Plan

> Execute inline with superpowers:executing-plans (project rule: no subagents). Steps use checkbox syntax.

**Goal:** Let one genre pair hold many games; add Rain World and Combolands.
**Architecture:** `MIX` in `docs/game-product/index.html` re-keyed by game id with pair field `p`; play logic looks games up by pair.
**Tech Stack:** single static HTML/JS page, Node check script, Chrome headless smoke.
**Spec:** `.cursor/plans/design/2026-12-21-game-product-multi-game-pairs.md`

## Global Constraints
- Our own design, no copied art. Colour = source. Words tagged with source.
- Video IDs only if checked via YouTube oEmbed. Facts not checkable → say so.
- No commit without owner OK.

## Review Focus
- Pair with 0 games → "No mix" text as today (smoke: existing no-mix test stays).
- Pair with 1 game → unchanged flow (smoke: Hades pair test stays).
- Pair with 2 games → 2 cards, info switch on click (new smoke test).
- Selection order reversed (Strategy then Roguelike) still finds both (new smoke test).
- Found count does not double count on replay (smoke: replay same pair, count unchanged).

### Task 1: Data shape + check
**Files:** `docs/game-product/index.html` (MIX, helpers), `docs/game-product/tools/check-index.mjs`
**Produces:** `MIX[id]={n,p:[a,b],y,t,info}`; `mixesOf(a,b) -> id[]`; `gameOf(id)`; `mixFace(id)`; game key for solo = genre key, for mix = game id (`isMix(k)=k in MIX`).
- [ ] check-index: add check every `MIX[id].p` = 2 keys of G in G order. Run → FAIL (no `p`).
- [ ] Re-key 12 entries (hades, frostpunk, hollowknight, eldenring, tlou, darkestdungeon, intothebreach, dontstarve, portal, smash, discoelysium, footballmanager). Replace all `k.includes("+")` and `key.split("+")` with `isMix`/`MIX[k].p`.
- [ ] Run check → OK.

### Task 2: Multi-game play
**Files:** index.html genres `play`, `revealGame`; tools/smoke.html
- [ ] Smoke: play rogue+strat (both orders) → table has 2 `.card.big` mix cards, names Into the Breach + Combolands; click second → info title Combolands. Found count +2 once, replay unchanged. Run → FAIL.
- [ ] Implement: 2+ games → `.stage.multi` row of smaller big cards, click card = `revealGame(id)` and mark selected; first auto-opens.
- [ ] Smoke passes; update count line "of 14".

### Task 3: Content
**Files:** index.html MIX/WORDS/SRC_C/SRC_GENRE, `docs/game-product/core-words.md`
- [ ] Rain World facts checked online; videos scraped + oEmbed checked.
- [ ] Combolands facts from `docs/explorations/combolands-logical-space` (studio, year, loop); videos if any exist.
- [ ] New words source-tagged; SRC_GENRE: Rain World → Survival, Combolands → Roguelike. Word-link check passes.
- [ ] Full smoke + check-index green; view in real browser at 8771.
