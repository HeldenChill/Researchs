# Game Product research: genre cards and deck home (2026-12-21)

RESUME HERE for the game product track. Separate from Logical Space theory and Forest_Bloom.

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
