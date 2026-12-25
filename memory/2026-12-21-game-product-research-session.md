# Game Product research: genre cards and deck home (2026-12-21)

RESUME HERE for the game product track. Separate from Logical Space theory and Forest_Bloom.

## LATEST 2026-12-25: Notebook page and note cards over videos

**Resume here.** Built, on `main`, **uncommitted**. Last owner words, about the smooth throw: **"good"**. The owner has not picked a link look or said what the notes will be about. [Design](../.cursor/plans/design/2026-12-25-game-product-notebook.md) and [plan](../.cursor/plans/implement/2026-12-25-game-product-notebook.md) cover the notebook only; the video cards grew from feedback and are described here. Lessons: [playbook v3.67](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#hand-feel-2026-12-25).

**What it does**
- **Notebook** (`notebook.html`, card on home): the owner's own notes and research cards (option B) lie on one table, float gently, are dragged, linked and written on directly. Search, undo, pan, zoom, Save file, Load file. Deleting asks in an in-page popup; Undo still works.
- **Links** plug into the card border. Dropdown: Pixel line (default), Beads, Chain, Pipe, Old curve. Built after "i do not like current link". No pick yet.
- **Note cards over videos** (`+ New note card` in the video window of `index.html`): several at once, unfinished ones survive a reload. Tag, icon and colour come from the game. While writing it is a panel with a Done button. After Done it **is** the notebook card, without buttons.

| Finished card | Result |
|---|---|
| Dropped with enough speed, left | flies out through the border, deleted, "Bring back" for 8 s |
| Dropped with enough speed, right | flies out through the border, saved to the notebook |
| Held, or dropped calmly or after a stop | stays where it is |
| Clicked | open for writing again |
| Left or right arrow key | delete or save |

**How the owner steered the video card** (each line replaced the one before)
1. "drag it to the left size, it be delete, drag in right size, it be save in NoteBook Page like tinder".
2. "when create, it can float freely [...] only when card be edit done" can it be dragged to act.
3. "only when you drag it with higher velocity [...] and touch left or right border make a function".
4. "only when i drop + enough velocity, then it do it function".
5. "when i drop, card has no velocity. Further more, i can create multiple card in it".
6. "the float is like normal card in notebook".
7. "it still not smooth and very interrupted". Then: "good".

**Files** in `docs/game-product`
- `notes.js` (`NB`, pure rules and file format), `faces.js` (card faces, `noteFace`, `drift`, `tiltCard`), `quicknote.js` (`QN`, the cards over videos), `notebook.html`. `feel.css` holds `.spot` (free card, both pages) and `.qn`. After a change to `feel.css`, raise its `?v=` in `index.html` and `notebook.html` (now 7).
- Storage: `gp-notebook`; unfinished cards in `gp-notebook-draft`; damaged data is copied to `gp-notebook-damaged`. Pages opened with `?test` use `gp-notebook-test`, so checks never touch real notes.
- Throw values at the top of `quicknote.js`: `FAST` 0.8 px/ms needed, as the fastest 40 ms inside the last `RECENT` 90 ms of movement; `HOLD` 220 ms standing still cancels; the flight speeds up by `PULL` .014 up to `TOP` 4. If throws feel too hard or fire by accident, change `FAST`.

**Checks** (all in `tools/`)
- Notebook smoke 38/38, video card smoke 47/47, research smoke 64/64, notes tests 11/11, check-index OK. Genre Poker smoke 21/21 before the last flight change; one run under heavy load failed at its start and passed on rerun.
- `quicknote-smoke.html` measures speed: it needs a **real clock** (about 40 s), not `--virtual-time-budget`. The others run with a virtual one.
- Hand-like mouse in one headless Chrome: 16 of 16 flicks acted, 12 of 12 calm moves or stops did nothing. With four browsers at once a few short flicks were missed.
- **Not tested:** touch, sound, dragging while a video really plays.

**Claude's calls the owner may change:** no confirm popup on a left throw ("Bring back" instead), no buttons on the finished card, glide after a drop, no arrows on links, old "My play notes" not moved into the notebook.

**Server:** `serve.cmd` (port 8771) now sends `no-cache` and is threaded. Plain `http.server` let Chrome run old files.

**Next:** ask the owner which link look stays, and whether to commit. Suggested: branch `feat/game-product-notebook` with only the `docs/game-product` files, the two plans and this note, because the working tree also holds another session's Forest_Bloom files.

Genre Poker is merged into main (checked 2026-12-25); older lines below say otherwise.

## Update 2026-12-22: three games added (uncommitted)

Branch `research/game-product`. Terra Nil and Roots of Yggdrasil added, Dorfromantik improved, words `tile placement`, `reverse city builder`, `drafting`. Now **203 games (184 mixes), 99 words**. Poker tests 25/25, research smoke 64/64, game smoke 21/21. Details in the [grove handoff](2026-12-22-forest-bloom-grove-art-session.md#game-product-additions). Genre Poker itself is unchanged.

## LATEST: Genre Poker playable, juice pass done (2026-12-21, fourth session end)

**Resume here.** Branch `feat/genre-poker` (from main `055e12c`), last commit `55f6bf1`, **not pushed, not merged**. Owner verdict at end: "still needs to improve, but now OK". Next session: owner plays more, names what still feels off; then merge decision.

**Session timeline**
1. Resolved merge conflicts (CLAUDE.md, playbook) after owner merged `research/game-product` into main; both branches had used playbook v3.38 and v3.39, so merge = v3.43.
2. Executed the Genre Poker plan inline (Tasks 0 to 5): `data.js` + `FAMILY`, `feel.css`/`feel.js`, engine `poker.js` (PK), `game.html`, Play card on home.
3. Owner feedback 1: second genre badge had no colour (fixed: set `--c2`); no Balatro score feel.
4. Owner feedback 2: "reached Typical Flush, don't know why"; score feel wrong. Added `PK.explain` (sentence + per-card tag, pattern `key`), restaged scoring in centre. Still wrong.
5. Owner: "find how Balatro builds its feel". Research (event queue with short delays scaled by game speed; juice_up = damped sin wobble of scale and rotation, cubic decay, 0.4 s; numbers swap instantly; score panel on the left; round score eases up while chips/mult drain; flames on big hands; rising pitch). Rebuilt scoring that way. Balatro is not installed locally, so its Lua was not read.
6. Owner: "number in score is bad". Own 5x7 chunky pixel digits as SVG (`pnum`, `num(el,v)`, hidden `.sr` text), panel in Balatro order: blind bar, big round score, hand name, chips x mult, hand total, Hands/Discards.
7. Owner: reason must be clearer + more text juice. Link band under linked cards (label = shared thing, ticks to cards), genre chips that light the linking genre, sentence with genre chips and gold game names; words pop in, band letters pop, scored card name wobbles, hand-name letters jump on right call, tilted +N labels, select/call juice.

8. Owner: chip value too small and not on the card; played cards had no hover. Fixed: chip badge on top of every card (grey when a blind zeroes it); played-card tooltip opens below the card; `PK.words` bug (JSON brackets broke word names) fixed. Owner picked **hand base chips** (Pair 10, Era 10, Verb 30, Doom 30, Family 40, Bridge 50, Flush 60; only when a card still scores); targets now **600 / 1200 / 2000** from a best-play sim; call buttons show chips×mult.

9. Owner could not open the game: Claude had stopped the 8771 server after tests. Lesson: leave the server running at hand-off (or point to `serve.cmd`).
10. Owner: hovering a selected hand card showed no info. Cause: `feel.css` `.card.sel .tip{opacity:0}` (research page rule). Fixed in `game.html` only (`#hand .card.sel:hover .tip`), checked in real Chrome (`55f6bf1`).

**State**
- Gates (latest): `node --test docs/game-product/tools/poker.test.mjs` **25/25**; game smoke **21/21**; research smoke 64/64.
- Earlier gates: `node --test docs/game-product/tools/poker.test.mjs` **22/22**; check-index OK; game smoke **19/19** (`--virtual-time-budget=150000`); research smoke **64/64** (250000).
- Key code in `game.html`: `SPEED` knob, `after()`, `juice(el,amt,rot)`, `dyna()` letters, `status()` +N labels, `bandOf/chipsOf/wordsHTML/popWords/drawBand`, `pnum/num`, `var busy, scoreLog, state` for the smoke.
- Rulings in ledger `.superpowers/sdd/2026-12-21-genre-poker/progress.md` (whole style block moved to feel.css; Pair = 2 top-chip cards; Play card is `a.playgame`; drained-boxes smoke assertion).

**Open**
1. Owner still wants better feel; ask for a specific moment (which number, which beat) or a screenshot.
2. Runtime PENDING: sound heard by owner, round 3 rule pill, summary after run over, `SPEED` choice (Balatro players often use 2x).
3. Deferred: played card cannot open research info panel; tune chips/targets after play; merge + push need owner OK.

## Earlier: Genre Poker built (2026-12-21, fourth session, mid)

**Resume here.** Branch `feat/genre-poker` from main `055e12c` (owner merged research/game-product into main). Plan executed inline, tasks 0 to 5 committed, not pushed or merged. Ledger `.superpowers/sdd/2026-12-21-genre-poker/progress.md` (rulings there).
- Files: `docs/game-product/data.js` (all data + `FAMILY`), `feel.css` (whole old style block), `feel.js` (tone, sfx, setMuted, jolt, shakeApp, floatText, faceHTML, tipHTML, wait), `poker.js` (global `PK`), `game.html`, `tools/poker.test.mjs`, `tools/game-smoke.html`. Home has a "Play" card (`a.playgame`) to `game.html`.
- Gates: `node --test docs/game-product/tools/poker.test.mjs` 18/18; check-index OK (now checks data.js, feel.js, poker.js, game.html); research smoke **64/64** (budget 250000); game smoke 16/16 (budget 60000).
- Runtime PENDING: sound/tilt by hand, "Called it!" pop seen, round 3 rule pill seen, owner play test. Observed: game deals 8 from `file://`; home and game screenshots look right.
- Open: owner plays one run and says if finding links is fun; tune chips/targets after.

## Earlier: Genre Poker learning game designed, plan ready (2026-12-21, third session)

**Resume here.** Next step: execute `.cursor/plans/implement/2026-12-21-genre-poker.md` inline (superpowers:executing-plans), starting Task 0. Owner has not yet said "start"; ask once, then go.

**State**
- Owner committed the earlier uncommitted research as `550901a` ("~FIX: Game Product"). Baseline for the plan = `550901a`. Only the new design and plan files are uncommitted (playbook v3.42 + this memory too).
- Design (approved): `.cursor/plans/design/2026-12-21-genre-poker.md`. Plan (written, self-checked, not yet reviewed by owner): `.cursor/plans/implement/2026-12-21-genre-poker.md`.

**Owner goal**: research content is enough; make a game inside Game Product that helps a player remember and understand the content deeper, **without tedious questions**. Owner has no experience with study games, so asked for 5 to 10 loop demos.

**Owner decisions**
- Loop: **Genre Poker** (option 4 of 8: Alchemy, Who Am I, Build-a-Game, Genre Poker, Timeline, Odd One Out, Expedition, Pitch Duel). Balatro-like: play up to 5 game cards; hands are links between games; score chips x mult.
- Hands: Pair x2 (share genre), Era x2 (3 within 5 years), Same Verb x3, Same Doom x3, Family x4 (3+ share genre), Bridge x5 (3+ mixes chained A+B, B+C, C+D), Typical Flush x6 (typical game + 2 of its mixes).
- **Call B**: player calls the hand type before playing. Right call x2; wrong call = plain chip sum and the real hand + link shown; no penalty screen, no lives. "No call" allowed. Calling a present-but-lesser hand counts as right.
- **Approach 2**: separate `game.html`; data moved out of `index.html` into shared plain-script `data.js` (works from `file://`); card feel into `feel.css`/`feel.js`; engine `poker.js` (global `PK`, pure).
- **Families A**: COMPARE verbs are unique per genre, so raw "same verb" = same genre. New `FAMILY` data: verb families Combat (action, shoot, fight, moba), Build (sim, surv, builder), Mind (strat, puzzle, imsim), Story (adv, vn, rpg), Body (platform, rhythm, horror, rogue), Social (party, sport). Doom families Death 7, Defeat 5, Collapse 4, Soft 3 (table in design 5.2). Rhythm = Collapse and RPG = Death are Claude's calls.
- First build = layers 1 to 3 (hand, call, 3 rounds with round-3 blind). Shop, word jokers, unlock-on-score, 8-round run, Book = later.

**Claude's calls (owner may override)**: chips 10 + 5 per unique [[word]] in t/loop/why (Hades = 45); targets 150/300/500; 4 plays, 3 discards, hand 8; blinds zeroGenre / before2010 / noEra.

**Plan tasks**: 0 baseline (check-index OK, smoke 63/63 at budget 250000); 1 data.js + FAMILY; 2 feel.js/css; 3 poker.js engine with 17 node:test tests (expected values reasoned from data and checked by script); 4 game.html + game-smoke.html; 5 home Play card (smoke 64/64), runtime checklist, memory. Tests: `node --test docs/game-product/tools/poker.test.mjs` (vm loader, top-level const needs `globalThis.X=X` lines).

**Lessons** in playbook v3.42.

## Earlier state (2026-12-21 end of day, after the second session)

**State**
- Branch `research/game-product`, last commit `6ce8ba2`. **All work since is uncommitted**: `docs/game-product/index.html`, `core-words.md`, `fact-check.md`, `play-notes.md`, `tools/check-index.mjs`, `tools/smoke.html`, new `tools/wiki-genre-counts.py`; plans `complete-research`, `multi-game-pairs`, `typical-game-rule` (design) + implement plans. Commit needs owner OK.
- Page: 5 decks (Genres, Games, Words, Compare, Sub-genres). 19 genres, **200 researched games (19 typical + 181 mixes)**, **142 of 171 genre pairs covered**, 96 words with pixel icons, 14 sub-genres, **604 videos** (oEmbed-checked).
- Gates: `node docs/game-product/tools/check-index.mjs` OK; smoke **63/63** with `--virtual-time-budget=250000` (40000 now stops early showing "running").

**Owner decisions this session**
- Word list tiles and word cards get icons (`WICON` word to icon map, 21 new icons, book fallback).
- Typical-game rule P1 to P6 + tie-break, in `.cursor/plans/design/2026-12-21-game-product-typical-game-rule.md`.
- Approved swaps: Roguelike = Binding of Isaac: Rebirth, Platformer = Super Mario Bros. Wonder, Sports & racing = EA Sports FC 24, Rhythm = osu!. Old picks kept as mixes (Slay the Spire, Celeste, Mario Kart 8, Beat Saber).
- Approved: up to 3 games per common pair, then best real fit for empty pairs even if niche; weak fits carry a "Fit note"; pairs with no real game stay empty (29 left; Gal*Gun skipped for sexual content).
- Approved: fill all video gaps (only The Idolmaster trailer missing).
- Card fixes: long names clamp to 2 lines (`long`, `xlong`), tag pill one line with ellipsis (`tlong`, max-width 76%), full text in `title`.

**Open**
1. Outside-source check done (8 consensus, 5 partial, 6 disagree). **Owner decided:** RPG keeps The Witcher 3 (Final Fantasy = J-RPG sub-genre), Adventure = Myst (done; The Walking Dead moved to Adventure + Visual novel), others stay. 201 games, 182 mixes. Smoke 63/63.
2. Facts (studio, year, platforms) of about 120 games added today are from memory, logged "not searched" in `fact-check.md`.
3. Info depth uneven: about 20 best-fit games have short loops and one-word studios.
4. Pairs with 3 or 4 games: last card may hide behind the open info panel (seen on Platformer + Shooter).
5. Commit and branch finish need owner OK. Play step (`play-notes.md`) not started.

**History of counts** (superseded): 54 mixes, then 58 (Platformer + Shooter), 87 (29 empty pairs), 91 (swaps), 122 (fill to 3), 181 (best fit).

## Where things are

- Branch `research/game-product` (from main `8a3c343`), 4 commits, **not pushed, not merged**. Owner did not pick the finish option; kept as is.
  - `78fd1f6` baseline: genre card page, Hades research, core words, plans
  - `3554893` deck home screen (Genres, Games, Core words)
  - `977981b` review fixes: cancel stale plays, fit hand width, restore focus
  - `73371ad` one-click play, source tabs, coloured word list
- Main page: `docs/game-product/index.html` (single static file, no external assets). Serve: `python -m http.server 8771 --bind 127.0.0.1` from `docs/game-product`, open `http://127.0.0.1:8771/` (YouTube embeds fail from `file://`).
- Gates: `node docs/game-product/tools/check-index.mjs` (script parses, decks exist) and headless smoke `chrome --headless=new --virtual-time-budget=40000 --dump-dom http://127.0.0.1:8771/tools/smoke.html` → **35/35** at `73371ad`.
- Research files: `docs/game-product/core-words.md` (18 words, source tags), `genre-map/games/hades.md`, `genre-map/balatro-ui-notes.md`.
- Plans: design `.cursor/plans/design/2026-12-21-game-genre-map.md`, `2026-12-21-game-product-decks.md`; implement same names in `implement/` (genre-map plan marked superseded for its HTML task).

## Owner goal and decisions

- Goal: **understand games well enough**; gap named by owner: does not know basic genres and the typical game of each. Not market or sales research.
- Approach A: genre map first (about 12 genres), one card per genre, hybrid diagram, then deep dive with 20–30 min play per picked genre.
- Style: owner rejected 18 static style mockups in favour of a **Balatro-like card feel** (tilt to cursor, bob, lift on select, pop, shake, synth sounds, swirling background). Built in our own design; Balatro art, font and frames not copied (m6x11 font question unanswered, monospace kept).
- Information display follows Balatro research: tooltip attached to card, coloured keywords, side panel like score panel, step reveal, separate list menu.
- Core words **grow step by step**: each research adds only the words it needed, tagged with source (Start, Action, Roguelike, Hades); colour = source.
- Game info: buttons **Game info** and **Watch videos** live in the side panel; info panel slides in from right, auto-opens 1.1 s after the reveal, about 46% width; hand and played card shrink to make room. Video window sits above the info panel, pops in and out.
- Page became the **main Game Product page**; owner picked option C: home screen of decks; each research topic = a deck.
- One-card decks play on click (no Play button). Big decks split into source tabs instead of crowding the hand. Word list window = colour chips + word tiles.

## Data now in the page

- Genres: Action (Devil May Cry 5), Roguelike (Slay the Spire), Simulation (Stardew Valley), Strategy (Civilization VI). Mixes: Hades (Action + Roguelike, fully researched), Frostpunk (Simulation + Strategy, no info yet).
- Hades videos (IDs checked via YouTube oEmbed): 9J7mebYcrJ4 Nitrogen analysis, 91t0ha9x0AE IGN trailer, Bz8l935Bv0Y launch trailer, p08S-p8lpR8 longplay, G0k2xgZjsmY no commentary. Noclip "Developing Hell" link not found; page offers a YouTube search and a paste box (saved in localStorage).
- Hades release dates came from memory, not re-checked online.

## Later same day: genre page completed (uncommitted)

- 12 genres now: added Platformer (Celeste), Shooter (DOOM 2016), Fighting (Street Fighter 6), RPG (Witcher 3), Puzzle (Tetris), Adventure (The Walking Dead), Survival (Minecraft), Sports & racing (Mario Kart 8), each with a pixel icon.
- 12 mixes; 11 games researched with info panel: Hades, Frostpunk, Hollow Knight, Elden Ring, The Last of Us, Darkest Dungeon, Into the Breach, Don't Starve, Portal, Smash Ultimate, Disco Elysium. Football Manager = mix card only.
- New games have no checked video IDs: `videos:[]` plus a YouTube search entry; button reads "Find videos". Awards only where confident; field now optional.
- Words 18 → 50 (each genre and game adds its own, source-tagged, own colour); core-words.md in step. All `[[word]]` links resolve (checked by script).
- Mix keys must follow G key order (play sorts selection by hand order).
- Smoke updated to new counts + Elden Ring any-order test: 36/36. Words deck now has 22 source tabs (may feel crowded).

- Owner then asked: every typical (single-genre) game researched too, and genre names are keywords. Done: `SOLO` info for all 12 typical games (merged into `G[k].info`); one genre played opens its info panel; Games deck has tabs Mixes (11) / Typical (12); 12 genre words + 5 game words (style rank, deckbuilder, cozy, turn-based, 4X) → 67 words, 28 sources; genre chips (`kw`) are hoverable words. Smoke 38/38. Still uncommitted.

- Owner: 28 word tabs too many. Fixed: tabs = Start + 12 genres (`WGROUPS`); game sources map to a main genre via `SRC_GENRE` (Hades → Roguelike, Elden Ring/Darkest Dungeon/Disco Elysium → RPG, etc.). Card tag still names the exact source. Word list window chips use the same 13 groups. Smoke 38/38.

- Videos added for all 22 researched games (Football Manager has no info panel, so none): 64 IDs, each checked via YouTube oEmbed (title + channel). Mostly Analysis + Trailer + Gameplay; Civ VI and SF6 have no analysis. Found by scraping YouTube search pages with Python (`videoRenderer` regex). Search buttons kept. Smoke 38/38.

## State at session end (2026-12-21, later session)

- Branch `research/game-product`, still 4 commits; **all work below is uncommitted** (index.html, core-words.md, tools/smoke.html). Owner never answered "commit?".
- Page: 3 decks. Genres 12 cards (pick 1 = typical game + info panel; pick 2 = mix). Games deck tabs Mixes 11 / Typical 12. Words deck 67 words in 13 tabs (Start + 12 genres).
- Data shapes in index.html: `G` (genres), `SOLO` (typical game info, merged into `G[k].info`), `MIX` (keys in G order), `WORDS` + `SRC_C` (source colours), `WGROUPS` + `SRC_GENRE` (word tab per source), `gameOf`/`gameFace` helpers.
- Gates: `node docs/game-product/tools/check-index.mjs` OK; smoke 38/38 (Chrome headless, served on 8771).

## Open next steps

1. Commit the uncommitted work (ask owner first), then finish choice for the branch (merge, PR, keep).
2. Facts (studios, years, awards) come from memory, not checked online; check before sharing.
3. Never viewed in a real browser by Claude: 12-card genre hand overlap, Roguelike tab of 13 words, video embeds, animations.
4. Football Manager is a mix card with no info or videos; Civ VI and SF6 have no analysis video.
5. Proposal still not approved: one `core-words.json` source; word-link check now exists only as an ad hoc node script (could move into check-index.mjs).
6. Deferred minors: two piles clicked during fly drops the second; video cleared on 300 ms timer under reduced motion.
7. Ideas not started: more typical games per genre, sub-genres, owner's 20–30 min play step from approach A.

## Mistakes this session (see playbook v3.38)

- A PowerShell IndexOf move matched a CSS comment and deleted the middle of the uncommitted page; rebuilt from conversation. PowerShell `R` is an alias for Invoke-History, so a helper named `R` silently did nothing.

## Lessons this later session (see playbook v3.40)

- Owner reads every new tag as a tab: 28 source tabs was "too much". Group by the parent concept (genre) and keep the exact source on the card.
- "Each game needs research" applied to single-genre games too, not only mixes; ask or assume symmetry.
- YouTube search pages scraped with Python (`videoRenderer` regex) + oEmbed check gave 64 real IDs fast. On Windows, `python -I` ignores PYTHONIOENCODING; wrap stdout in UTF-8 in the script.
- Smoke counts are data-dependent; when data grows, update expected counts deliberately and add a test for the new behaviour, not only the number.

## Bug fixed: YouTube error 153 in video window (2026-12-21)

- Cause (confirmed by screenshot test): page opened as `file://` sends no Referer; YouTube refuses the embed ("Video player configuration error", 153). Same embed plays from `http://localhost`.
- Fix: `vidHTML(v, proto)` shows a "Watch on YouTube" link card under `file:`; `docs/game-product/serve.cmd` starts the server on 8771 and opens the page. Check added to `check-index.mjs` (failed first). Smoke 38/38. Uncommitted.

## Many games per genre pair + Rain World, Combolands (2026-12-21, uncommitted)

- Owner: Combolands fits Roguelike + Strategy (shared with Into the Breach); many future games share genres, so code must allow it.
- `MIX` now keyed by game id with `p:[genreA,genreB]` in G order; helpers `isMix`, `mixesOf(a,b)`, `genresOf`. Pair with 2+ games: `showMany` row of cards, first auto-opens info, click switches (`.cur`). Found count = games.
- Added Rain World (platform+surv, facts checked online) and Combolands (rogue+strat, facts from `docs/explorations/combolands-logical-space/source`). Videos oEmbed-checked. Words 67 → 71 (ecosystem, emergent, chain reaction, quota); Combolands words under Strategy tab like Into the Breach.
- check-index checks `p`; smoke 44/44. Design and plan: `.cursor/plans/{design,implement}/2026-12-21-game-product-multi-game-pairs.md`.
- Added 13th genre Immersive sim (`imsim`, typical game Dishonored, BAFTA Best Game 2013 checked online, 4 oEmbed-checked videos, keyhole icon). Words 74 (immersive sim, systemic, stealth); word tabs 14. Smoke 45/45. Minor: "Immersive sim" tag pill on the big card slightly overlaps the corner symbol.

## Complete research plan executed (2026-12-21, uncommitted)

- Plan `.cursor/plans/implement/2026-12-21-game-product-complete-research.md`, ledger `.superpowers/sdd/2026-12-21-game-product-complete-research/progress.md`.
- 19 genres (Core 13 / More 6 tabs, picks survive tab switch, play in G order): + Horror (Silent Hill 2), Rhythm (Beat Saber), Party (Among Us), MOBA (League of Legends), Builder (Cities: Skylines), Visual novel (Steins;Gate).
- 54 mixes (all with info + 2-3 oEmbed-checked videos; FM filled; Prey + 38 more). Games deck tabs: Typical + one per first genre.
- New decks: Compare (`COMPARE` verb/lose/session/who, table `#cmp`), Sub-genres (`SUB`, 14). Play notes per genre in localStorage, `exportNotes()`, `play-notes.md`.
- Words 89, 20 word tabs (at the 20 limit). `fact-check.md`: awards searched; platforms/studios of 35 new mixes and older games still "not searched".
- Gates: check-index OK, smoke 63/63.
