# 10. Pass 3 reduce phase: which added words are really needed

Spec `.cursor/plans/design/2026-12-16-combolands-reduce-phase.md`, plan `.cursor/plans/implement/2026-12-16-combolands-reduce-phase.md`. Base 28 (CL-5) fixed. A word is dropped only if other words already say it.

## 0. Result

On paper, 78 words become **56**: base 28 unchanged, added words 50 become 28 (30 removed, 8 new general words). Still no new Do word.

**Built 2026-12-16 (stage B):** the simulator registry now holds 56 words (`registry.test.js` checks it). Every approved rewrite runs; 180 of 180 tests pass. A golden snapshot froze one seeded 20-week run per item (175 items: scores per week, log length, town counters) before any change; it matched exactly after every group, and its file hash never changed. Building the snapshot found one old crash (a queued run of a piece that grew into a new kind), fixed with a test first. Weak spot: 7 rows cannot be placed on the snapshot island (no inland Ocean); Trawler, Irrigation and Quay are held by their own sample tests.

| Group | Decision | Before | After | Change |
|---|---|---|---|---|
| A1 counters | CL-18 | 78 | 74 | −4 |
| A2 conditions | CL-19 | 74 | 73 | −1 |
| A3 per and value sources | CL-20 | 73 | 68 | −5 |
| A4 needs | CL-21 | 68 | 65 | −3 |
| A5 modify settings | CL-22 | 65 | 63 | −2 |
| A6 signals and votes | CL-23 | 63 | 59 | −4 |
| A7 other | CL-24 | 59 | 56 | −3 |

Check: 50 added − 30 removed + 8 new = 28 added; 28 + 28 = 56.

**8 new general words:** `if` (A2), `per {select, count, each}` and `value {read, times}` (A3), needs bound `min`/`max` with `'all'` (A4), reach circle (A5), `added` and `changed {op}` events (A6), `cause` (A7).

**20 added words kept, each with no base rewrite that gives the same result:**

| Word | Reason |
|---|---|
| modify sign | flip on odd count, not an add or a set |
| triggered | activation-only timing |
| vote | matches a running total |
| minVotes | gates passives, which `if` cannot |
| connects | data form of CL-4 `connect` |
| terrain (alone) | terrain under any piece |
| shore | derived terrain in `placedOn` lists |
| notKind | kind is not a tag |
| create kind target | copies the target's kind |
| excludeEvent | skips the event tile |
| coveredBy (reach) | tiles whose coverer's range holds this tile |
| chance | rng draw on a step |
| connected | flood fill |
| stacksOnSelf + boost per level | level up by placing on own kind |
| pattern + heirlooms + unremovable | offset-kind test, remove guard |
| direction random | rng facing |
| off-board pieces | structure |
| neighbours tags, terrain | now also holds the coveredBy filter |
| paint, Wild, painted | Wild matches every guild and category |
| Ghost Paint swap | rewrites a searched tag |

**Lesson:** most cuts came from one rule used again and again: a name (counter, field, event, reading) is an instance of a word, not a word. A word stays only when it adds behaviour.

**Next:** owner reads this file and the HTML board; commit on owner GO.

## 1. Usage map (Task A0)

Users = rows among the 175 items whose row text uses the word (regex over the row JSON, script in the plan ledger folder; approximate for row-shape words). Interpreter sites are listed per group in its verdict section.

| Word | Kind | Approval | Users | Users (names) |
|---|---|---|---|---|
| needs.max | parameter | CL-12 | 3 | Wizard's Tower, Reservoir, Vault |
| potions | parameter | CL-12 | 2 | Wizard's Tower, Wizard |
| connects | rowKey | CL-12 | 2 | Portal, Palisade |
| terrain (alone) | filter | CL-12 | 1 | Enclave |
| removed (self) | when | CL-12 | 5 | Treasure Chest, Kelp Field, Manure, Banner, Watch Tower |
| scored + amount | when | CL-12 | 2 | Hideout, Warehouse |
| shore (derived terrain) | terrain | CL-14 | 6 | Fishing Boat, Fishing Hut, Seaweed Farm, Port, Crane, Quay |
| notKind | filter | CL-14 | 9 | Fish Trap, Fishing Hut, Trawler, Warehouse, Tax Collector, Treasury, Stable, Herb Garden, Tycoon |
| blueprints | parameter | CL-14 | 9 | Reservoir, Grain Silo, Port, Graveyard, Marketplace, Lodging House, Druid, Cultivator, Fool |
| needs.global | parameter | CL-14 | 1 | Reservoir |
| needs.adjacent.orth | parameter | CL-14 | 2 | Irrigation, Quay |
| boost per target to self | parameter | CL-14 | 1 | Fruit Orchard (grown) |
| grown | when | CL-14 | 1 | Windmill |
| create kind target | parameter | CL-14 | 1 | Gardener's Cottage |
| excludeEvent | parameter | CL-14 | 4 | Harvester, Treasury, Brewery, Guard Tower |
| ownMultAbove1 | parameter | CL-14 | 1 | Fishing Hut |
| needs.range.allTerrain | parameter | CL-14 | 1 | Trawler |
| modify reach | parameter | CL-14 | 2 | Crane, Stable |
| perEach | parameter | CL-14 | 1 | Clipper |
| stored + eventAmount | parameter | CL-14 | 1 | Warehouse |
| per distinctKind | parameter | CL-14 | 1 | Trading Post |
| onlyIf | ruleKey | CL-15 | 5 | Hut, Homestead, Tenement, Townhouse, Plot |
| coveredBy + row key range | reach | CL-15 | 7 | Well, Hut, Homestead, Tenement, Townhouse, Plot, Fountain |
| chance | parameter | CL-15 | 5 | Fountain, Brewery, Inventor, Merchant, Statuette |
| bySource | parameter | CL-15 | 1 | Fountain |
| rarity | filter | CL-15 | 2 | Park, Kitchen |
| connected | reach | CL-15 | 1 | Town Hall |
| stacksOnSelf + boost per level | rowKey | CL-15 | 1 | Obelisk |
| votes, upgrades | parameter | CL-15 | 2 | Statue, Mason |
| gained + counter filter | when | CL-15 | 4 | Treasury, Circus, Bank, Shaman |
| pattern + heirlooms + unremovable | filter | CL-15 | 8 | Temple North-West Wing, Temple North-East Wing, Temple South-West Wing, Temple South-East Wing, Admiral, Cultivator, Fool, Antiquarian |
| changed (+ transformed) | when | CL-15 | 2 | Fountain, Brewery |
| heirloomValue + value from a counter | parameter | CL-15 | 4 | Reliquary, Jeweller, Vault, Shrine |
| ifTarget | parameter | CL-15 | 10 | Sawmill, Smelter, Blacksmith, Carpenter, Depot, Nomad's Wagon, Bandit Camp, Pirate Ship, Jeweller, Woodcutter |
| triggered | when | CL-16 | 4 | Warehouse, Ash, Estate, Field Hospital |
| direction random | parameter | CL-16 | 1 | Ballista |
| modify reach whenInRange false | parameter | CL-16 | 1 | Stable |
| modify guild | parameter | CL-16 | 1 | Palisade |
| off-board pieces (council, equipped) | rowKey | CL-17 | 31 | Admiral, Druid, Cultivator, Ranger, Tycoon, Politician, Witch, Fool, Warrior, Inventor, Merchant, Wizard, … |
| vote | when | CL-17 | 13 | Statue, Admiral, Druid, Cultivator, Tycoon, Politician, Fool, Merchant, Wizard, Artist, Antiquarian, Spymaster, … |
| minVotes | ruleKey | CL-17 | 11 | Admiral, Druid, Cultivator, Ranger, Tycoon, Politician, Witch, Fool, Warrior, Inventor, Merchant |
| councilMult | parameter | CL-17 | 10 | Admiral, Druid, Cultivator, Ranger, Tycoon, Politician, Witch, Fool, Warrior, Inventor |
| neighbours tags, terrain | filter | CL-17 | 2 | Ranger, Harpoon |
| perAround | parameter | CL-17 | 3 | Warrior, Honeypot, Harvest Basket |
| byMove | parameter | CL-17 | 3 | Warrior, Inventor, Statuette |
| coveredBy (filter) | filter | CL-17 | 1 | Inventor |
| paints | parameter | CL-17 | 1 | Artist |
| paint, Wild, painted | filter | CL-17 | 3 | Ingots, Rainbow Paint, Ghost Paint |
| Ghost Paint swap | parameter | CL-17 | 1 | Ghost Paint |
| modify sign | parameter | CL-17 | 1 | Fawkes Mask |

## 2. Group A1: counters

Base fact: CL-5 `add` is "add **to any counter**" (08, Do table, CM-30). A counter name is an instance, not a word (P1-b already said so for `potions`). So a registry entry that only names a new counter is already said by `add to`.

| Word | Verdict | Rewrite | Sample before | Sample after | Users | Risk |
|---|---|---|---|---|---|---|
| potions | **drop** | base `add` `to: <counter>` | Wizard's Tower `{word:'add', value:1, to:'potions'}` | same row, unchanged | 2 | none: row text unchanged; counter name moves to a data list |
| blueprints | **drop** | same | Reservoir `{word:'add', value:1, to:'blueprints'}` | same row | 9 | none |
| votes, upgrades | **drop** | same | Statue `{word:'add', value:1, to:'votes'}` | same row | 2 | none. `councilVote` (vote for a seated councillor) is not a counter; it stays with `vote` (group A6) |
| paints | **drop** | same | Artist `{word:'add', value:1, to:'paints'}` | same row | 1 | none |
| heirloomValue + value from a counter | **split**: `heirloomValue` part **drop** (counter name); "value from a counter" part moves to group A3 (per sources) | `add to: 'heirloomValue'` | Jeweller `{word:'add', value:1, to:'heirloomValue'}`; Vault `value:{counter:'gold', times:10}` | Jeweller same; Vault decided in A3 | 4 | none for the counter half |

Interpreter sites: no interpreter code per counter. Names live in data: `src/state.js:9` (state fields), `src/cover.js:24` (`COUNTERS` list checked by coverage).

**Code change in stage B:** registry entries removed (4 whole, 1 cut down to "value from a counter" and handed to A3). `COUNTERS` stays as data, renamed in a comment as "counter names (instances of `add to`, not words)". No row and no interpreter change, so the golden runs cannot move.

**Count:** 78 → 74 (4 dropped; the split entry stays until A3).

**Owner:** approved as written, CL-18 (2026-12-16).

## 3. Group A2: conditions

Correction to section 1: the `ifTarget` matcher also caught `onlyIfPrevious` (10 rows). `onlyIfPrevious` is a CL-5-era do setting, not a registry word, so it stays. `ifTarget` alone has 1 user (Jeweller).

What each one tests today:

| Word | Where it sits | Test | Checked at | Interpreter |
|---|---|---|---|---|
| onlyIf | rule | a select (Plot: `reach: coveredBy`, filter Irrigator) finds at least 1 target | when the rule is due; activation skips it | `src/week.js:204-206` |
| ifTarget | do step | at least 1 of the rule's targets matches a filter | per step, also on activation | `src/week.js:98` |
| minVotes | rule | the source piece has at least n votes | passive collect and signal delivery | `src/words.js:47`, `src/week.js:52` |

`onlyIf` and `ifTarget` are the same test: "a select finds at least one target". `ifTarget` is that test on a select whose source is the rule's own targets. `minVotes` is a different test. It reads the councillor's vote count, which is progress on an off-board piece and not a select on the board. It belongs with `vote` ("at vote n") in group A6.

| Word | Verdict | Rewrite | Sample before | Sample after | Users | Risk |
|---|---|---|---|---|---|---|
| onlyIf | **merge** into `if` | rule `if: <select>`: the rule runs only if the select finds at least 1 target | Plot rule `onlyIf: {reach:'coveredBy', filter:{tags:['Irrigator']}}` | Plot rule `if: {reach:'coveredBy', filter:{tags:['Irrigator']}}` | 5 (Plot, Hut, Homestead, Tenement, Townhouse) | none: same check, same place (due time, activation skips) |
| ifTarget | **merge** into `if` | do step `if: {from:'targets', filter}`: `from: 'targets'` is a new value of the existing `from` select key (today `'event'`) | Jeweller step `{word:'add', value:2, to:'heirloomValue', ifTarget:{tags:['Luxury']}}` | `{word:'add', value:2, to:'heirloomValue', if:{from:'targets', filter:{tags:['Luxury']}}}` | 1 | small: the step `if` must read the targets the rule picked, not pick again (a new random pick would change Jeweller). Pinned by the sample test |
| minVotes | **move to A6** (vote family) | decided with `vote` | Druid rule `minVotes: 1` | A6 | 11 | none here |

New word `if`, kind rule key and do key. Shape: a select (`reach`, `range`, `filter`, `from`). It runs only if the select finds at least 1 target. At rule level it is checked when the rule is due, and activation skips it. At step level it is checked every time the step runs.

**Code change in stage B:** `RULE_KEYS` gets `if` in place of `onlyIf`. `DO_COMMON` gets `if` in place of `ifTarget`. `targetsOf` accepts `from: 'targets'` (the rule's already-picked targets, no new rng draw). The 5 house rows and Jeweller are rewritten. In the registry, `onlyIf` and `ifTarget` are replaced by one entry `if`.

**Count:** 74 → 73 (2 entries merged into 1; minVotes handed to A6).

**Owner:** approved as written, CL-19 (2026-12-16).

## 4. Group A3: how much (per sources and value sources)

Two families hide here. Interpreter: `src/week.js:103-116` (add), `src/words.js:75-88` (boost, passive).

- **Count sources** say how many times the amount is applied. CL-5 already has `per: 'target'` (n = number of rule targets).
- **Value sources** say which number the amount is. CL-5 has a plain number.

| Word | Family | Today |
|---|---|---|
| perEach | count | n = floor(n / perEach) (Clipper: 1 gold per 3 targets) |
| per distinctKind (+ includeSelf) | count | n = distinct kind names among targets (Trading Post) |
| perAround | count | n = floor(matching tiles around each target / each) (Warrior, Honeypot, Harvest Basket) |
| boost per target to self | count | boost goes to the source itself, n = its passive targets (Fruit Orchard grown, per adjacent Apiary) |
| value from a counter (from the A1 split) | value | value = town counter × times (Vault: gold × 10) |
| stored + eventAmount | value | value = event's score after Mult; `to: 'stored'` piece store; release value = store, `reset` |
| ownMultAbove1 | value | value = own Mult − 1, floor 0 (Fishing Hut) |

`councilMult` is also a value source, but it reads the vote table, so it goes to A6 with the other vote words.

### Rewrite 1: one general `per`

`per` becomes either `'target'` (base, unchanged) or `{ select?, count?, each? }`:
- `select`: count this select instead of the rule targets. Its `from: 'target'` (new value of the existing `from` key) runs it around each target.
- `count`: `'pieces'` (default) or `'kinds'` (distinct names). `includeSelf` stays as a key of the select.
- `each`: divide and round down.

| Word | Verdict | Sample before | Sample after |
|---|---|---|---|
| perEach | **merge** into `per` | Clipper `{word:'add', value:1, to:'gold', per:'target', perEach:3}` | `{word:'add', value:1, to:'gold', per:{each:3}}` |
| per distinctKind | **merge** | Trading Post `{word:'add', value:10, per:'distinctKind', includeSelf:true}` | `{word:'add', value:10, per:{count:'kinds', includeSelf:true}}` |
| perAround | **merge** | Harvest Basket `{word:'boost', value:0.5, perAround:{filter:{tags:['Stall']}}}` | `{word:'boost', value:0.5, per:{select:{from:'target', reach:'adjacent', filter:{tags:['Stall']}}}}` |
| boost per target to self | **merge** | Fruit Orchard (grown) `{word:'boost', value:1, to:'self', per:'target'}` with select adjacent Apiary | rule select `{reach:'self'}`; step `{word:'boost', value:1, per:{select:{reach:'adjacent', filter:{kind:'Apiary'}}}}` |

### Rewrite 2: one value source `read`

`value` becomes a number or `{ read, times? }`. `read` is one of `'counter:<name>'` (town counter), `'store'` (own piece store), `'event'` (signal's score after Mult) or `'ownMultAbove1'`.

Is `ownMultAbove1` still a word in disguise? It is a reading of own Mult. `'mult'` with a `minus: 1, floor: 0` would be purer, but it adds two settings to drop one. So it stays as a named reading, inside `read`.

| Word | Verdict | Sample before | Sample after |
|---|---|---|---|
| value from a counter | **merge** into `read` | Vault `value:{counter:'gold', times:10}` | `value:{read:'counter:gold', times:10}` |
| stored + eventAmount | **merge** into `read`, plus the A1 rule | Warehouse `{value:'eventAmount', to:'stored'}`, release `{value:'stored', reset:true}` | `{value:{read:'event'}, to:'store'}` (a piece counter, A1 rule: a name, not a word), release `{value:{read:'store'}}` then `{word:'add', value:{read:'store', times:-1}, to:'store'}` (reset as an add, `reset` key gone) |
| ownMultAbove1 | **merge** into `read` | Fishing Hut `{word:'boost', value:'ownMultAbove1'}` | `{word:'boost', value:{read:'ownMultAbove1'}}` |

### Risks
- Fruit Orchard: today n = its passive target set. After the rewrite n = count of the `per` select. They match only if the select is the same (adjacent Apiary, no other filter). The B golden run pins it.
- Warehouse reset: the second step must run after the release in the same rule run. It does today, since steps run in order. If release scores 0 the reset still runs (adds 0).
- No rng: every count select uses `pick: 'all'`, so there is no new draw.

**Count:** 73 → 68 (4 count words become 1 `per`; 3 value words become 1 `read`).

**Owner:** approved as written, CL-20 (2026-12-16).

## 5. Group A4: needs (placement rules)

Base (CL-4/5): `needs: [{ adjacent: { filter, min } }]`, a count of matching tiles around the cell, at least `min`. Interpreter: `src/words.js:370-378` (`needMet`), called from `legalCells` line 391. Four added words widen it:

| Word | Users | Today |
|---|---|---|
| needs.max | Wizard's Tower, Vault (no building adjacent), Reservoir (no Reservoir in town) | upper bound beside `min` |
| needs.global | Reservoir, Irrigation | count over the whole town, not adjacent |
| needs.adjacent.orth | Irrigation, Quay | count over the 4 orthogonal tiles |
| needs.range.allTerrain | Trawler | every tile in range 2 (own tile included) is Ocean |

### The finding

Three of the four words re-invent **where to count**, which the base already says with reaches: `orth`, `global` and `range` are CL-5 reaches. The fourth pair (`max`, `allTerrain`) is **how many must match**: a bound.

### Rewrite: needs entry = reach + filter + bound

A needs entry becomes `{ reach, r?, filter, min?, max? }`:
- `reach`: one of the CL-5 reaches `adjacent` (default), `orth`, `range` (with `r`), `global`. Counted from the cell being placed on, plain geometry (no rails, no reach circles: nothing is placed yet).
- `filter`: base filter. Terrain alone is already a filter key (CL-12 P1-d).
- `min`, `max`: a number, or `'all'` (every counted tile must match).

| Word | Verdict | Sample before | Sample after |
|---|---|---|---|
| needs.adjacent.orth | **drop** (base reach `orth`) | Quay `{adjacent:{filter:{kind:['Port','Crane','Quay']}, min:1, orth:true}}` | `{reach:'orth', filter:{kind:['Port','Crane','Quay']}, min:1}` |
| needs.global | **drop** (base reach `global`) | Reservoir `{global:{filter:{kind:'Reservoir'}, max:0}}` | `{reach:'global', filter:{kind:'Reservoir'}, max:0}` |
| needs.max | **merge** into bound | Wizard's Tower `{adjacent:{filter:{building:true}, max:0}}` | `{reach:'adjacent', filter:{building:true}, max:0}` |
| needs.range.allTerrain | **merge** into bound | Trawler `{range:{r:2, allTerrain:['ocean']}}` | `{reach:'range', r:2, filter:{terrain:['ocean']}, min:'all'}` |

New word: **needs bound** (parameter): keys `min`, `max`; value a whole number ≥ 0 or `'all'`. Replaces `needs.max` and `needs.range.allTerrain`.

### Proof on paper
- Quay, Irrigation: orth tiles = `orth4`, same function the reach uses; count and `min:1` unchanged.
- Reservoir, Irrigation global: global reach = every tile, same list `needMet` builds today.
- Wizard's Tower, Vault: same 8 tiles, same `max:0`.
- Trawler: range r=2 = `tilesInRange(x,y,2)`, own tile included (dx=dy=0 is in range). `terrain` alone tests tile terrain whatever stands on it (`words.js:290`, the same `terrainIn` call). `min:'all'` = count equals tiles counted = `every`. Unchanged.

### Risks
- Select `adjacent` uses `adjacentWithRails` and select `range` adds reach circles. Needs must use plain geometry, or a rail or circle next to the cell would change legal cells. B4 keeps a needs-only tile function; golden run pins it.
- `filter: {terrain}` alone with an empty tile: line 297 returns true for terrain-only filters, so empty Ocean counts. Matches today.
- No rng: placement legality draws nothing.

**Count:** 68 → 65 (2 drops; 2 words merge into 1 bound).

**Owner:** approved as written, CL-21 (2026-12-16).

## 6. Group A5: modify settings

Base `modify` (CL-4/5) "rewrites another rule's tags, reach, timer, limit or value". Its `what` key names the field: base uses `tags`, `range`, `wait`, `targets`, `timer` with `by` (add) or a list (`tags`, added). Interpreter: `src/week.js:171-180` (counters), `src/words.js:101-165` (passives: `withReachCircles`, `guildOf`, `multOf`, `rangeOf`, `waitOf`).

| Word | Users | Today |
|---|---|---|
| modify guild | Palisade | enclosed pieces' guild replaced, last one wins (`guildOf`) |
| modify sign | Fawkes Mask | each passive flips the piece's score sign through its Mult; odd count = negative (`multOf`) |
| modify reach | Crane, Stable | target's range gains a circle of radius `range` centred on the modifier, if the modifier stands in the target's range |
| modify reach whenInRange false | Stable | same circle, in-range check skipped |

### Verdicts

| Word | Verdict | Sample before | Sample after | Why |
|---|---|---|---|---|
| modify guild | **drop** | Palisade `{word:'modify', what:'guild', guild:'Frontier'}` | `{word:'modify', what:'guild', set:'Frontier'}` | `guild` is a field name, an instance of base `modify what` (A1 rule: a name, not a word). The value is a plain set, as `tags` already sets a list. Key `guild` renamed `set` so no field-named key is left |
| modify reach + whenInRange false | **merge** into one **reach circle** | Crane `{what:'reach', range:7}`; Stable `{what:'reach', range:4, whenInRange:false}` | Crane `{what:'reach', circle:7}`; Stable `{what:'reach', circle:4, anywhere:true}` | Two words, one behaviour (add a circle around the modifier); the in-range check is a setting of that one word. 2 to 1 |
| modify sign | **keep** | Fawkes Mask `{what:'sign'}` | unchanged | Field name alone is not enough: flip (odd count) is neither an add nor a set. `boost` adds to Mult, cannot make it negative from any Mult. No rewrite holds for every Mult |

### Proof on paper
- Palisade: `guildOf` reads the last passive with `what:'guild'`; it reads `.set` instead of `.guild`. Same piece, same last-wins order. Guild filter tests unchanged.
- Crane: circle 7, in-range check on (default). `withReachCircles` reads `d.circle` for `d.range`, `!d.anywhere` for `d.whenInRange !== false`. Same tiles. Stable: check off, same tiles.

### Risks
- Last-wins order in `guildOf` comes from `passivesOf` order; unchanged since only the key name changes.
- `range` is both a `what` value (`what:'range', by`) and today's reach-circle key. Renaming the key to `circle` ends that double meaning.
- No rng.

**Count:** 65 → 63 (1 drop, 2 merge into 1; sign kept).

**Owner:** approved as written, CL-22 (2026-12-16).

## 7. Group A6: signals and votes

Base (CL-5): when-kinds `placed`, `every`, `signal`, `passive`; signal events `created`, `removed`, `ran`, `activated`. Event names follow the A1 rule: an event is a name for "this Do word just happened", not a word of its own, unless it carries behaviour no base word has. Interpreter: emits `src/week.js:121` (gained), `:153` (transformed), `:155` (grown), `:230` (scored); delivery `src/week.js:33-63`; votes `src/week.js:39-44`, `src/words.js:47, 79-81`.

| Word | Users | Today |
|---|---|---|
| removed (self) | Treasure Chest, Kelp Field, Manure, Banner, Watch Tower | `signal removed` + `reach self`: the removed piece hears its own removal (special path `week.js:33`) |
| scored + amount | Hideout, Warehouse | event after a piece scores; payload `amount`, `amountAfterMult` |
| gained + counter filter | Treasury, Circus, Bank, Shaman | event after `add` to a town counter; filter `counter`, `amount:'>0'` |
| grown | Windmill | a piece transformed itself (`change transform` with target = source) |
| changed (+ transformed) | Fountain, Brewery | any of created, removed, transformed |
| triggered | Warehouse, Ash, Estate, Field Hospital | rule runs only when the piece is activated, never on a timer |
| vote | 13 councillors | councillor rule runs when its vote total hits n (or `'5+'`) |
| minVotes | 11 | rule (passive or signal) live only while votes ≥ n |
| councilMult | 10 councillors | value = the council vote table at the source's vote count |

### Verdicts

| Word | Verdict | Sample before | Sample after | Why |
|---|---|---|---|---|
| removed (self) | **drop** | Treasure Chest `when:{kind:'signal', event:'removed', reach:'self'}` | unchanged text | Already said by base words: event `removed` + reach `self`. The interpreter path stays; the registry entry goes |
| scored + amount, gained + counter filter | **merge** into **added** | Hideout `{event:'scored'}`; Treasury `{event:'gained', filter:{counter:['gold'], amount:'>0'}}` | Hideout `{event:'added', filter:{to:['score']}}`; Treasury `{event:'added', filter:{to:['gold'], amount:'>0'}}` | Both mean "an `add` landed": to the score, or to a counter. One event, `to` says where. 2 to 1 |
| grown, changed (+ transformed) | **merge** into **changed** with `op` | Windmill `{event:'grown'}`; Brewery `{event:'changed'}` | Windmill `{event:'changed', filter:{op:['grow']}}`; Brewery `{event:'changed'}` (any op) | Both mean "a `change` landed". `op` is `create`, `remove`, `transform` or `grow` (transform of itself). 2 to 1 |
| councilMult | **merge** into `read` (CL-20) | `{word:'boost', value:'councilMult'}` | `{word:'boost', value:{read:'councilMult'}}` | A named reading, same as `ownMultAbove1`. `read` already exists, so −1 |
| triggered | **keep** | — | — | Activation-only timing. Not `signal activated`: delivery skips the piece's own events (`week.js:48`), and a signal rule runs after the activation, not as it |
| vote | **keep** | — | — | Matches a running total (and `'5+'`). The `counter` filter reads an event's counter name, not a piece's total; no base word tests a total |
| minVotes | **keep** | — | — | Gates passives too. `if` (CL-19) is a select test checked when a rule is due; passives are never due. Widening `if` would change its meaning |

### Proof on paper
- `added`: the two emit sites stay where they are (`week.js:121` and `:230`), same order, same payload. Only `type` and the counter key name change (`counter` → `to`; score emits `to:'score'`). Hideout and Warehouse read `amount`/`amountAfterMult` as today. Filtering stays at delivery (Review Focus 4).
- `changed`: `transformed` and `grown` both emit today, in that order (`:153`, `:155`). After: one `changed` event with `op:'transform'`, then one with `op:'grow'`. Brewery today hears created, removed and transformed but **not** grown; after the rewrite, unfiltered `changed` would also hear `grow`. Fix on paper: Brewery and Fountain get `filter:{op:['create','remove','transform']}`. Then both hear the same events as today.
- `read:'councilMult'`: same table, same Wild rule (`words.js:79-81`).

### Risks
- Brewery/Fountain double hearing (above): the filter must be written, or every Crop growth adds one extra run. Golden run catches it.
- Event list length: no new events, so delivery order and rng draws are unchanged.
- Base event names stay; `added` and `changed` replace 4 added names.

**Count:** 63 → 59 (1 drop, 2 pairs merge, councilMult into `read`; triggered, vote, minVotes kept).

**Owner:** approved as written, CL-23 (2026-12-16).

## 8. Group A7: other

20 words not in A1 to A6 (`paints` was already dropped in A1, CL-18; correction made after the gate). Rule for this group: drop only if base words (or a word already kept) say it with the same result; otherwise keep. Most are kept.

### Verdicts that change the count

| Word | Verdict | Sample before | Sample after | Why |
|---|---|---|---|---|
| rarity | **drop** | Kitchen `range(4, {tags:['Common']})` | unchanged text | Rarity is already read as a base tag (`baseTagsOf`, `words.js:132-137`); the filter is base `tags`. `modify tags` adds it (Park). `rarity.js` stays as row data, not a word |
| coveredBy (filter) | **drop** into base `neighbours` + kept reach `coveredBy` | Inventor `filter:{coveredBy:{tags:['Provisioner']}}` | `filter:{neighbours:{reach:'coveredBy', tags:[...]}}` | Both say "some tile in a reach from this target has a piece with these tags". `neighbours` gets the reach (default `adjacent`, today's behaviour). Tags read as base tags for `coveredBy`, as today |
| bySource + byMove | **merge** into **cause** | Fountain `when:{..., bySource:true}`; Inventor `when:{event:'created', byMove:true, ...}` | `when:{..., cause:'source'}`; `when:{..., cause:'move'}` | Both test who caused the event. `'source'`: reach is tested on the causing piece, none for a move. `'move'`: only events a placement move made. 2 to 1 |

### Kept, with reason

| Word | Why kept |
|---|---|
| connects | data form of the CL-4 word `connect` (rails, Portal); no base registry word does it |
| terrain (alone) | widens a base key to test terrain under any piece; no other word reads that |
| shore | derived terrain; `placedOn` takes a terrain list, not a filter, so `ocean` + `neighbours terrain` cannot stand in |
| notKind | kind is not a tag; `notTags` cannot say it |
| create kind target | copy of the target's kind; `kind:'event'` reads the event, not the target |
| excludeEvent | skips the event tile; `excludeSource` skips the source, a different tile |
| coveredBy + row key range (reach) | a reach no base reach gives (tiles whose coverer's range holds this tile) |
| chance | the only rng draw on a step |
| connected | flood fill; no base reach walks a chain |
| stacksOnSelf + boost per level | placing on own kind raises a level; no base word |
| pattern + heirlooms + unremovable | offset-kind test and remove guard; no base word |
| direction random | rng facing; base `direction` is fixed |
| off-board pieces | structure (council, equipped); not a word that can be rewritten away |
| neighbours tags, terrain | now also carries the `coveredBy` filter (above) |
| paint, Wild, painted | Wild matches every guild and category; no base word |
| Ghost Paint swap | rewrites a searched tag in own selects; no base word |

### Proof on paper
- rarity: no row or interpreter line changes; only registry entries go.
- Inventor: `filter.coveredBy` (`words.js:313-315`) runs reach `coveredBy` from the tile and tests base tags. `neighbours` with `reach:'coveredBy'` runs the same call; tags read with `baseTagsOf` for this reach. Same result.
- `cause`: `week.js:53` (byMove) and `:57-59` (bySource) become two branches on `w.cause`. Same checks, same order.

### Risks
- `neighbours` default reach must stay `adjacent8` with today's raw/derived tag rule, or Ranger and Harpoon move. Golden run pins them.
- No rng change: `chance` and `direction random` kept as they are.

**Count:** 59 → 56 (2 drops, 1 pair merged). First written as 55, which counted `paints` twice.

**Owner:** approved as written, CL-24 (2026-12-16).
