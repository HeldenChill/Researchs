# Game Product Decks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (project rule: inline). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `docs/game-product/index.html` into a home screen of decks (Genres, Games, Core words) that deal into the existing card hand.

**Architecture:** One `DECKS` object drives everything; the existing hand, tooltip, sound, shake, info panel, video and word code become shared engine functions that read the current deck. A home view shows deck piles; picking one hides home, deals that deck's cards, and the side panel switches to deck mode with "Back to decks".

**Tech Stack:** Single static HTML file, plain JS, CSS. Node only for `node --check`. Served by `python -m http.server 8771` from `docs/game-product`.

**Spec:** `.cursor/plans/design/2026-12-21-game-product-decks.md`

## Global Constraints

- One file: `docs/game-product/index.html`. No external fonts, scripts or images.
- Keep every current behaviour inside the Genres deck: 1 card = typical game, 2 cards = mix, step reveal, shake, sound, auto-open info after 1100 ms, video window above info panel.
- Deal stagger 100 ms per card, ease-out entrance 0.3–0.5 s; exits ease-in 0.2–0.3 s.
- Reduced motion: no animation, same end state.
- No new research content.

## Review Focus

1. Switching decks while info panel or video is open → both close, no late auto-open (Task 2 step 3).
2. Selection carries over between decks → selection clears on deck change (Task 2 step 3).
3. Words deck with 18 cards overflows the hand → hand scrolls or fans tighter, all cards reachable (Task 3 step 2).
4. Keyboard-only use of home → piles focusable, Enter opens deck, Escape or "Back to decks" returns (Task 1 step 3).
5. Mix progress lost on deck switch → `found` set persists across decks (Task 2 step 3).

---

### Task 1: Deck data and home screen

**Files:** Modify `docs/game-product/index.html`

**Interfaces:**
- Produces: `DECKS = {genres, games, words}`; each `{id:string, name:string, c:string, icon:string[], cards:string[], maxPick:number, progress:()=>string, play:(keys:string[])=>Promise<void>}`.
- Produces: `showHome():void`, `openDeck(id:string):void`, `curDeck:string|null`.

- [ ] **Step 1:** Add `#home` view (deck piles, centred row) and hide `.main` hand while on home. Each pile: three stacked card backs in deck colour, top card shows deck icon, name, card count, `progress()` line.
- [ ] **Step 2:** Pile hover lifts and tilts like hand cards; click or Enter calls `openDeck(id)`.
- [ ] **Step 3:** Verify: `node --check` on extracted script passes; in browser, Tab reaches all three piles, Enter opens one, "Back to decks" returns home.
- [ ] **Step 4:** Commit `feat(game-product): deck home screen`.

### Task 2: Deck engine

**Files:** Modify `docs/game-product/index.html`

**Interfaces:**
- Consumes: `DECKS`, `openDeck`, `showHome`.
- Produces: `dealHand(id):void` (builds hand cards from `DECKS[id].cards`, staggered 100 ms with deal sound), `resetTable():void` (clears selection, table, slots, game buttons, closes info and video, bumps `revealToken`).

- [ ] **Step 1:** Move current genre play logic into `DECKS.genres.play`; Play button calls `DECKS[curDeck].play(sel)`; `maxPick` limits selection (genres 2, games 1, words 1).
- [ ] **Step 2:** Side panel: title = deck name; slots hidden when `maxPick` is 1; add "Back to decks" button calling `resetTable(); showHome()`.
- [ ] **Step 3:** Verify Review Focus 1, 2, 5 by hand: open Hades info, press Back, open Genres again → info closed, no selection, mix count still 1 of 2.
- [ ] **Step 4:** Commit `feat(game-product): shared deck engine`.

### Task 3: Games and Core words decks

**Files:** Modify `docs/game-product/index.html`

- [ ] **Step 1:** `DECKS.games`: one card per `MIX` entry with `info` (now Hades); play = show big card, set game buttons, auto-open info after 1100 ms. `DECKS.words`: one card per `WORDS` key, coloured by source tag; play = big card with meaning, source and core-words link.
- [ ] **Step 2:** Words hand with 18 cards: tighter overlap so all fit at 1280 px width; below that, hand scrolls sideways.
- [ ] **Step 3:** Verify: every deck plays; `node --check` passes; reduced-motion setting shows end states.
- [ ] **Step 4:** Update `.cursor/plans/implement/2026-12-21-game-genre-map.md` note: Genre-Map.html replaced by Genres deck in `index.html`. Commit `feat(game-product): games and words decks`.
