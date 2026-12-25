# Notebook Page Implementation Plan

> **For agentic workers:** execute inline with superpowers:executing-plans, task by task (project rule: no subagents unless the owner asks). Steps use checkbox syntax.

**Goal:** A Game Product page where the owner writes notes on cards, places them freely, and links them to each other and to research cards.

**Architecture:** `notes.js` holds the notebook rules as pure functions that return a new state, so undo is a list of earlier states. `faces.js` holds card faces moved out of `index.html`, shared by both pages. `notebook.html` draws the state, handles mouse and keyboard, and saves.

**Tech Stack:** Plain HTML, CSS and JavaScript. `node:test` for rules. No new library.

**Spec:** `.cursor/plans/design/2026-12-25-game-product-notebook.md`

## Current and target

```mermaid
flowchart LR
  subgraph Current
    i1[index.html has card faces inside] --> d1[data.js and feel.js]
    n1[no notebook, faces cannot be shared]
  end
  subgraph Target
    i2[index.html] --> fa[faces.js]
    nb[notebook.html] --> fa
    nb --> no[notes.js]
    fa --> d2[data.js and feel.js]
  end
```

## Global Constraints

- Works from `serve.cmd` and from a double-clicked file: plain `<script src>`, no modules, no fetch.
- `game.html`, `poker.js` and `data.js` are not edited.
- Same card look: reuse `faceHTML`, `tipHTML`, `feel.css`, `sfx`. New CSS goes in `notebook.html`.
- User and file text passes through `NB.esc` before it becomes HTML.
- Storage key `gp-notebook`. With `?test` in the address the key is `gp-notebook-test`, so checks never touch real notes.
- No `alert`, `confirm` or `prompt`.
- No commit until the owner asks. The tree also holds another session's uncommitted files: do not touch them.

## Review Focus

1. Note text with `<`, quotes or `[[` shows as typed (Task 1 `esc` test, Task 3 smoke).
2. Undo while typing in a note must undo the text, not delete a card (Task 3 smoke).
3. A damaged save in the browser must not be overwritten by an empty notebook (Task 3 smoke).
4. The notebook open in two tabs: the older tab must not overwrite newer notes (Task 3, `storage` event).
5. A card near the window edge: open card and info box stay on screen (Task 3 smoke).

---

### Task 1: Notebook rules

**Files:** Create `docs/game-product/notes.js`, `docs/game-product/tools/notes.test.mjs`

**Interfaces, produces:** global `NB`. Every function that changes something returns a new state; a change that does nothing returns the same object.

| Function | Rule |
|---|---|
| `empty()` | `{v:1, cards:[], links:[]}` |
| `addNote(s,x,y)` | Appends `{id,kind:"note",x,y,title:"",tag:"",text:"",icon:"book",color:"#1fa58f"}`; id is `c` + highest number + 1 |
| `addRef(s,kind,key,x,y)` | kind `game`, `genre` or `word`; the same kind and key is on the table once |
| `edit(s,id,patch)` | Only title, tag, text, icon, color, only on notes |
| `move(s,id,x,y)`, `remove(s,id)` | `remove` also drops the card's links |
| `link(s,a,b)`, `unlink(s,a,b)`, `label(s,a,b,text)` | No self link, one per pair in either order |
| `linksOf(s,id)` | `[{id:otherId,label}]` |
| `freeSpot(s,x,y)` | Nearest spot, searching rings of 170 by 226, where no card is closer than 150 across and 206 down |
| `dump(s)`, `parse(text)` | `parse` gives `{ok:true,state}` or `{ok:false,error}` |
| `esc(t)` | Escapes `& < > " '` |

`parse` refuses the whole file for: not JSON, `v` not 1, missing lists, a card with a bad or repeated id (must match `^c\d+$`), unknown kind, or non-finite x or y. It repairs: a bad colour becomes the default, non-text fields become empty, links to missing cards, self links and repeats are dropped.

- [x] **Step 1: Write failing tests** in `notes.test.mjs`, loading the file with `vm` as `poker.test.mjs` does:
  - `ids never repeat after a delete in the middle`: add 3, remove `c2`, add, last id is `c4`.
  - `old states stay unchanged`: `dump(before)` is equal before and after add, edit, move, link, remove.
  - `one link per pair`: `link(a,b)`, `link(b,a)`, `link(a,a)` leave 1 link; a link to a missing id changes nothing.
  - `delete drops links`: 3 cards linked in a row, remove the middle, 0 links.
  - `research card is added once and cannot be edited`.
  - `freeSpot`: 30 cards placed one after another at 0,0 never overlap.
  - `dump then parse gives the same data`.
  - `bad files are refused`: `"{"`, `"null"`, `{"v":2}`, x as text, repeated id, unknown kind; each has a non-empty `error`.
  - `parse repairs`: colour `red;x` becomes `#1fa58f`, a link to `c9` is dropped.
  - `esc`: `<img src=x onerror="a">'&` has no raw `<`, `>`, `"` or `'`.
- [x] **Step 2:** `node --test docs/game-product/tools/notes.test.mjs`. Expect FAIL, `notes.js` missing.
- [x] **Step 3:** Write `notes.js`.
- [x] **Step 4:** Run again. Expect 10 pass, 0 fail.

### Task 2: Shared card faces

**Files:** Create `docs/game-product/faces.js`. Modify `docs/game-product/index.html`, `docs/game-product/tools/check-index.mjs`

**Interfaces, produces:** globals `fmt`, `kw`, `isMix`, `gameOf`, `gameFace`, `soloFace`, `mixFace` moved unchanged, plus `genreFace(k, extra="")`, `wordFace(w)`, and `refFace(kind,key)` that returns a face or `null` for an unknown key (own keys only, so `constructor` is unknown).

- [x] **Step 1:** In `check-index.mjs` add `faces.js` to `SHARED` and `notes.js` to the syntax-only list. Run `node docs/game-product/tools/check-index.mjs`. Expect FAIL, `index.html must load faces.js`.
- [x] **Step 2:** Move the code, load `faces.js` after `feel.js` in `index.html`. The genres deck passes its live line as `extra`.
- [x] **Step 3:** Run the check. Expect OK.
- [x] **Step 4:** Run the existing research smoke once (served on 8771, `--virtual-time-budget=250000`). Expect 64/64.

### Task 3: The page

**Files:** Create `docs/game-product/notebook.html`, `docs/game-product/tools/notebook-smoke.html`. Modify `check-index.mjs`

**Interfaces, consumes:** `NB`, `refFace`, `faceHTML`, `tipHTML`, `sfx`, `setMuted`. **Produces for the smoke:** `state`, `view`, `KEY`, `openCard(id)`, `commit(next, tag)`.

Decisions:

- Structure: a toolbar panel on top; `#table` fills the window; `#world` inside it carries pan and zoom as one transform; each card is `.spot` (place, drift) around a `.card` (tilt). Links are one SVG behind the cards, joining card centers.
- `commit(next, tag)`: pushes the old state to undo (50 kept), saves, redraws. Commits in a row with the same tag, such as typing in one field, make one undo step. Undo button and Ctrl+Z; inside a text field Ctrl+Z stays the browser's own.
- Drift: CSS only, up to 6 px, 6 to 10 s, start and length taken from the card number. Off for reduced motion.
- Drag starts after 5 px of movement, so a click still opens. Glide on release is at most 160 px over 260 ms.
- Open card: a large cream card with the fields on it, centered on its card and kept 12 px inside the window. Fields: title (80 letters), tag (24), note, icon grid from `ICON`, 10 colours from the genres, links with label (40) and remove, "Link to" list, Delete or "Remove from table", Done. Escape or a click on the table closes it. An empty title shows as "Untitled".
- Info box: note cut at 8 lines; below the card when there is no room above.
- Search: first 12 matches over genres, games, words. A card already on the table is centered instead of added again.
- Load: `parse` first, then `commit`, so Undo brings the old notebook back. A bad file shows its error in the status line.
- Damaged browser save: copied to `KEY + "-damaged"`, page starts empty and says so.
- `storage` event for `KEY`: take the newer state from the other tab and close the open card.
- File name: `game-product-notebook-YYYY-MM-DD.json`.

- [x] **Step 1:** Extend `check-index.mjs`: `notebook.html` loads `data.js feel.js faces.js notes.js` in order and its inline script parses. Expect FAIL, file missing.
- [x] **Step 2:** Write `notebook-smoke.html` against `../notebook.html?test`. Checks:
  - empty table shows the hint; New card opens a card; typed title and note appear on the card and in its info box
  - text `<b>x</b>` in title and note shows as typed, no `<b>` element is made
  - searching Hades adds one card; adding it again leaves one
  - linking by the list draws one line; its label shows
  - pointer drag of 200 px moves the card, the line end follows, and a reload keeps the place
  - pointer drag from the dot to another card makes a link
  - Delete then Undo brings back the card and its link; Ctrl+Z in a text field deletes no card
  - bad file keeps the notebook and shows an error; a good file loads
  - damaged save is kept under `gp-notebook-test-damaged`
  - open card is fully inside the window for a card at the corner
- [x] **Step 3:** Write `notebook.html`. Run the check. Expect OK.
- [x] **Step 4:** Run the smoke headless on 8771. Expect all pass.

### Task 4: Home card, look at it, notes for next session

**Files:** Modify `index.html`, `memory/2026-12-21-game-product-research-session.md`

- [x] **Step 1:** Add a Notebook card (`a.playgame`, `href="notebook.html"`) after Genre Poker on home. Genre Poker stays first because the research smoke reads the first one.
- [x] **Step 2:** Screenshot home and a notebook with about 8 linked cards at 1400 by 900. Fix what looks wrong.
- [x] **Step 3:** Run `check-index.mjs`, `notes.test.mjs`, and the notebook smoke a last time.
- [x] **Step 4:** Update the session memory: what was built, checks with real counts, what the owner has not judged yet.
