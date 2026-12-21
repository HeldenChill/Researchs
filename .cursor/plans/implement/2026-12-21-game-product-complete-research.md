# Game Product complete research Implementation Plan

> Execute inline with superpowers:executing-plans (project rule: no subagents). Steps use checkbox (`- [ ]`) syntax. Tick only what was observed.

**Goal:** Fill research gaps, add 6 genres, about 40 mixes, a Comparison deck, a Sub-genres deck and play notes.
**Architecture:** All data and code stay in `docs/game-product/index.html` (objects `G`, `SOLO`, `MIX`, `WORDS`, `SRC_C`, `SRC_GENRE`, `WGROUPS`, `ICON`, `DECKS`). New objects `COMPARE`, `SUB`. Research facts recorded in `docs/game-product/fact-check.md`.
**Tech Stack:** static HTML/JS, Node gate `tools/check-index.mjs`, Chrome headless smoke `tools/smoke.html`, Python scraper + YouTube oEmbed (`scratchpad/yt.py` pattern: search page `videoRenderer` regex, then oEmbed title + channel).
**Spec:** `.cursor/plans/design/2026-12-21-game-product-complete-research.md`

## Global Constraints
- Our own design: own pixel icons, no copied art or fonts. Colour = source/genre, used everywhere.
- A video ID enters the page only after oEmbed returns its title and channel. Title and channel copied from oEmbed.
- Studio, year, platforms, awards: checked online; source URL logged in `fact-check.md`. Unverifiable award → leave `awards` out.
- Words grow only from research done, source-tagged, mirrored in `core-words.md`. Every `[[word]]` resolves.
- Tabs grouped by parent concept; no tab row over 20 buttons.
- `MIX[id].p` = 2 genre keys in G order. Ids lowercase, no spaces.
- Serve over `http://127.0.0.1:8771` for smoke and screenshots; stop own server after.
- No commit without owner OK.

## Review Focus
- Pick 2 genres in different genre tabs → still a valid mix play (Task 2 smoke).
- Pick order across tabs reversed → same mix found (Task 2 smoke).
- Play notes with empty text → nothing saved, no empty Markdown section (Task 7 smoke).
- Very long game name (e.g. "The Legend of Zelda...") on mix card → no overflow (Task 4: existing long-name smoke runs on Games deck).
- Pair with 2 games at 700 px window → both cards inside table (Task 4 smoke).

---

### Task 0: Baseline
- [ ] `git status --short`; serve 8771; `node tools/check-index.mjs` OK; smoke `DONE 45/45`.

### Task 1: Gaps and fact check of existing games
**Files:** index.html (`footballmanager`, `SOLO.strat`, `SOLO.fight`), create `docs/game-product/fact-check.md`, `core-words.md`.
- [ ] Football Manager: info (studio Sports Interactive, publisher Sega, loop, why, awards if verified) + Analysis/Trailer/Gameplay videos.
- [ ] Civ VI and SF6: one oEmbed-checked Analysis video each.
- [ ] Prey (2017) mix `prey` p `["shoot","imsim"]`, full research.
- [ ] Fact check every existing game (26). Table in `fact-check.md`: game | field | page value | checked value | source URL. Fix page where wrong.
- [ ] Smoke: Games deck Mixes count updated; check-index OK.

### Task 2: Engine for many genres and many mixes
**Files:** index.html DECKS.genres, DECKS.games, `renderGroups`, `resetTable`, click handler; tools/smoke.html.
**Produces:** `GENRE_TABS={Core:[13 existing keys],More:["horror","rhythm","party","moba","builder","vn"]}`; genres deck `groups()=["Core","More"]`; `keepSel:true` on genres deck = tab switch keeps `sel`; play sorts `sel` by `Object.keys(G)` index (not hand DOM order). Games deck `groups()=["Typical",...genres that are p[0] of some mix]`, `cards(g)` = mixes with `p[0]===g`.
- [ ] Smoke first (FAIL): add `horror` stub to `GENRE_TABS.More` only after Task 3; here test with More tab holding `imsim` temporarily: select `action` in Core, switch to More, pick `imsim`, play → Prey. Then select `imsim` first, `shoot` second → same result. Move `imsim` back to Core in Task 3.
- [ ] Implement `keepSel`, G-order sort, games grouping.
- [ ] Smoke green (update games-deck test: `#groups button` count = 1 + number of distinct `p[0]`).

### Task 3: Six new genres
**Files:** index.html `G`, `SOLO`, `ICON`, `WORDS`, `SRC_C`, `WGROUPS`, `SRC_GENRE`; core-words.md; fact-check.md; smoke.
**Values:**
| key | n | s | typical | y |
|---|---|---|---|---|
| horror | Horror | Ho | Silent Hill 2 | 2001 |
| rhythm | Rhythm | Rh | Beat Saber | 2019 (full release) |
| party | Party | Pa | Among Us | 2018 |
| moba | MOBA | Mb | League of Legends | 2009 |
| builder | Builder | Bu | Cities: Skylines | 2015 |
| vn | Visual novel | Vn | Steins;Gate | 2009 |
- [ ] Smoke first: genres deck tabs `Core (13)` and `More (6)`; play `horror` alone → info h2 "Silent Hill 2"; Words deck tabs 20; FAIL.
- [ ] Data per genre: G entry (`m` uses ≥1 `[[word]]`), SOLO info (facts checked, ≥2 videos incl. Trailer + Gameplay), own 12×12 icon, genre word + 1–2 game words.
- [ ] Smoke green; screenshot More tab.

### Task 4: Mixes
**Files:** index.html `MIX`, `WORDS`, `SRC_C`, `SRC_GENRE`; core-words.md; fact-check.md; smoke.
Candidate list (id, p). Drop a candidate only if facts contradict the pair; log the drop in fact-check.md.
- Batch A, old genres: cultofthelamb rogue+sim; valheim action+surv; baldursgate3 strat+rpg; obradinn puzzle+adv; riskofrain2 rogue+shoot; rocketleague action+sport; bioshock shoot+imsim; deusex rpg+imsim; hitman puzzle+imsim; spelunky rogue+platform; masseffect shoot+rpg; persona5 sim+rpg; papersplease sim+puzzle; balatro rogue+puzzle; pubg shoot+surv; braid platform+puzzle; ittakestwo platform+adv; subnautica surv+adv.
- Batch B, new genres: re4 action+horror; deadspace shoot+horror; inscryption rogue+horror; untildawn adv+horror; theforest surv+horror; phasmophobia horror+party; necrodancer rogue+rhythm; hifirush action+rhythm; tetriseffect puzzle+rhythm; justdance rhythm+party; fallguys platform+party; overcooked sim+party; wiisports sport+party; overwatch shoot+moba; factorio strat+builder; rimworld surv+builder; dorfromantik puzzle+builder; againstthestorm rogue+builder; fortnite shoot+builder; aceattorney puzzle+vn; ddlc horror+vn.
- [ ] Smoke first: Mixes found "of 54" (14 + Prey + 18 + 21); pair `horror`+`vn` → Doki Doki Literature Club; pair `shoot`+`imsim` → 2 cards (Prey, BioShock); at 700 px both Prey and BioShock cards sit inside `#table`; FAIL.
- [ ] Batch A data (each: t, info loop 5 steps, 3 why, videos ≥2, facts logged). check-index OK after batch.
- [ ] Batch B data, same.
- [ ] Smoke green; word-link check `[]`.

### Task 5: Comparison deck
**Files:** index.html `COMPARE`, `DECKS.compare`; smoke.
**Produces:** `COMPARE[genreKey]={verb:string, lose:string, session:string, who:string}` for all 19 keys; deck id `compare`, maxPick 1, cards = G keys (tabs Core/More); play → table `#cmp` with 19 rows × 4 columns, played genre row `.hl`, columns sortable by click on header? No: fixed order G.
- [ ] Smoke first: home shows 4 piles; play `rogue` in compare → `#cmp tr` count 20 (header + 19), `.hl` row text includes "Roguelike"; FAIL.
- [ ] Implement + data.
- [ ] Smoke green.

### Task 6: Sub-genres deck
**Files:** index.html `SUB`, `DECKS.subs`, `ICON` reuse parent icon; WORDS; smoke.
**Produces:** `SUB[id]={n, parent:genreKey, g:typicalGame, y, t}`; cards coloured by parent; tabs by parent genre. Set: metroidvania(platform, Hollow Knight), soulslike(action, Dark Souls), deckbuilder(rogue, Slay the Spire), tactics(strat, XCOM 2), 4x(strat, Civilization VI), colonysim(builder, RimWorld), survivalhorror(horror, Resident Evil), battleroyale(shoot, PUBG), extraction(shoot, Escape from Tarkov), bulletheaven(action, Vampire Survivors), cozy(sim, Animal Crossing: New Horizons), autobattler(strat, Teamfight Tactics), heroshooter(shoot, Overwatch), socialdeduction(party, Among Us).
- [ ] Smoke first: home 5 piles; Sub-genres deck play `metroidvania` → big card name "Metroidvania", tag "Platformer"; FAIL.
- [ ] Implement; existing words metroidvania/souls-like/deckbuilder/4X reused as card text links.
- [ ] Smoke green.

### Task 7: Play notes
**Files:** index.html info panel (typical game of a genre only), smoke.
**Produces:** textarea `#note` in info panel for solo genres; saves to `localStorage["gp-note-"+genreKey]` on input (debounced 400 ms); button `#noteExport` copies Markdown `## <Genre> (<game>)\n<text>` for every non-empty note to clipboard and shows "Copied".
- [ ] Smoke first: type "fast fun" into Puzzle note, reload frame, note persists; empty Rhythm note excluded from export text (`exportNotes()` returns string; test string). FAIL.
- [ ] Implement `exportNotes(): string`.
- [ ] Smoke green; create empty `docs/game-product/play-notes.md` with heading and how-to line.

### Task 8: Final
- [ ] check-index OK; smoke all PASS (record count); word-link `[]`.
- [ ] Screenshots: genres Core and More tabs, a 2-game pair, Compare table, Sub-genres hand, 700 px width.
- [ ] Update memory file and MEMORY index; playbook lesson if any.
- [ ] Ask owner: commit.
