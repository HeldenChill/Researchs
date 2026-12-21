# Game Genre Map Implementation Plan

> **Superseded 2026-12-21:** the visual page is now the Genres deck in `docs/game-product/index.html` (plan `2026-12-21-game-product-decks.md`). Task 4 `Genre-Map.html` will not be built; card content tasks still apply.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule: inline, no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a beginner-friendly genre map: 12 genre cards, a hub, a hybrid mix diagram and a visual HTML page.

**Architecture:** Plain Markdown files under `docs/game-product/`, one card per genre from a fixed template, a map README with a Mermaid mix diagram, and one self-contained HTML page built from the cards. A small Node check script is the gate: it fails when a card misses a template heading or the hub misses a link.

**Tech Stack:** Markdown, Mermaid, one static HTML file (no build), Node (already installed) for the check script.

**Spec:** `.cursor/plans/design/2026-12-21-game-genre-map.md`

## Global Constraints

- Branch `research/game-product`. Do not push.
- English, simple words; no jargon without a plain explanation in the same sentence.
- No market data, sales or monetization. No Logical Space decomposition.
- One clear typical game per genre first; a second only if it shows a different face of the genre.
- Mermaid labels follow `.claude/rules/diagrams.md` (no `()`, `->`, `#`, `<>`).
- Card headings exactly: `## In one line`, `## Typical games`, `## Core loop`, `## Feeling`, `## Why players love it`, `## Sub-genres`, `## Watch it`.

## Review Focus

1. Owner reads a card and still cannot picture the game → each `## Core loop` describes concrete player actions (verbs), checked by reading in Task 2 step 3.
2. A typical game that is obscure or unplayable today → each pick is widely known and still sold or playable; Task 2 step 3.
3. Genre overlap confuses (roguelike vs action) → `## In one line` says what separates it from the nearest genre; Task 2 step 3.
4. HTML page breaks offline → no external fonts, scripts or images; Task 4 step 2.
5. Cards drift from template → check script, Task 1.

---

### Task 1: Folder, hub and check script

**Files:**
- Create: `docs/game-product/README.md`
- Create: `docs/game-product/genre-map/README.md` (stub: title + genre table with 12 rows linking `cards/<slug>.md`)
- Create: `docs/game-product/tools/check-cards.mjs`

**Interfaces:**
- Produces: genre slugs used by every later task: `action`, `platformer`, `shooter`, `fighting`, `rpg`, `strategy`, `simulation`, `puzzle`, `adventure`, `survival`, `roguelike`, `sports-racing`.
- Produces: `node docs/game-product/tools/check-cards.mjs` → exit 0 and prints `OK 12 cards` when all cards exist with all 7 headings and the map README links each; else exit 1 listing each missing file or heading.

- [ ] **Step 1:** Write `check-cards.mjs` with the slug list and heading list from Global Constraints.
- [ ] **Step 2:** Run `node docs/game-product/tools/check-cards.mjs`. Expected: FAIL, lists 12 missing cards.
- [ ] **Step 3:** Write hub README (purpose, link to map, progress list of steps 1–6 from spec flow) and map README stub.
- [ ] **Step 4:** Commit: `docs(game-product): add genre map hub and card check`.

### Task 2: Twelve genre cards

**Files:**
- Create: `docs/game-product/genre-map/cards/<slug>.md` × 12

**Interfaces:**
- Consumes: slugs and headings from Task 1.

- [ ] **Step 1:** Write the 12 cards from the template. `## Typical games` gives name, year, platform. `## Watch it` gives a search phrase, e.g. `Hollow Knight first 10 minutes gameplay`.
- [ ] **Step 2:** Run check script. Expected: `OK 12 cards`.
- [ ] **Step 3:** Read each card against Review Focus 1–3; fix in place.
- [ ] **Step 4:** Commit: `docs(game-product): add 12 genre cards`.

### Task 3: Hybrid mix diagram

**Files:**
- Modify: `docs/game-product/genre-map/README.md`

- [ ] **Step 1:** Add a `flowchart LR` showing at least 6 hybrids, each as a game node linked from its parent genres (e.g. Hades from action and roguelike; Stardew Valley from simulation and rpg; Minecraft from survival and simulation).
- [ ] **Step 2:** Add a short "How to read this map" section: start with genre table, then hybrids.
- [ ] **Step 3:** Run check script. Expected: `OK 12 cards`. Confirm diagram labels break no rule in `.claude/rules/diagrams.md`.
- [ ] **Step 4:** Commit: `docs(game-product): add genre hybrid diagram`.

### Task 4: Visual HTML page

**Files:**
- Create: `docs/game-product/genre-map/Genre-Map.html`

- [ ] **Step 1:** One self-contained file: grid of 12 genre tiles, each a distinct colour with bright outline; click a tile to open its card content (in-page, data embedded); hybrids shown as tiles bridging two colours.
- [ ] **Step 2:** Open in browser offline. Expected: 12 tiles, every tile opens, no console errors, no network requests.
- [ ] **Step 3:** Commit: `docs(game-product): add visual genre map page`.

### Task 5: Owner pick and deep-dive setup

**Files:**
- Modify: `docs/game-product/README.md`

- [ ] **Step 1:** Ask owner to pick 2–3 genres. Record picks and date in hub.
- [ ] **Step 2:** For each pick, add a "Play notes" section to its card with prompts: what did you do most, what did you feel, when did you want to stop.
- [ ] **Step 3:** Runtime checklist (owner only): watch or play 20–30 min per pick; write notes. Mark PENDING until owner reports.
- [ ] **Step 4:** Commit: `docs(game-product): record deep-dive picks`.
