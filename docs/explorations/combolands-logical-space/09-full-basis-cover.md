# 09. Full basis cover (Pass 3)

Goal (CL-8): write every Combolands building, councillor and building-changing item as a data row in the CL-5 words. Grow the words only where an item forces it (CL-9, CL-10). Plan: `.cursor/plans/implement/2026-12-15-combolands-full-basis.md`.

```mermaid
flowchart LR
    Src[source txt] --> Rows[guild rows]
    Rows --> Cover[cover.js report]
    Cover --> Table[section 2 table]
    Rows --> Prop[word proposals]
    Prop --> Gate[owner gate]
    Gate --> Reg[word registry]
```

## 0. Cover result (2026-12-15)

| Items | Found | Covered (the simulator runs the row) | Not covered | No source |
|---|---|---|---|---|
| Buildings (132, Temple Wing as 4) | 132 | 131 | 1: Slums (custom handler, Pass 2) | 0 |
| Game-created kinds with rules or tags (grown Crops, house stages, Manure, Ash) | 12 | 12 | 0 | 0 |
| Councillors | 15 | 15 | 0 | 0 |
| Modifiers with source text (7 Tomes, 9 named) | 16 | 16 | 0 | 0 |
| Paints, perks, heirlooms, potions without text | unknown | 0 | not written | full lists missing (section 3) |

Out of scope by CL-11 and not counted as missing: draws, shop, consumable slots, milestones, "Up to N per placement", Hazards.

**Words.** CL-5 base: 28 (5 Do words, 4 when-kinds, 9 reaches, 10 filter keys). After the cover: 78 registry entries, +50.

| Approval | Batch | Added | Entries |
|---|---|---|---|
| CL-12 | 1 Arcane, Rogues | 6 | needs.max, potions, connects, terrain alone, removed self, scored |
| CL-14 | 2 Agricultural, Maritime | 15 | shore, notKind, blueprints, needs.global, needs orth, boost to self, grown, create copy, excludeEvent, ownMultAbove1, needs.range, modify reach, perEach, stored, distinctKind |
| CL-15 | 3 Civic, Commercial | 13 | onlyIf, coveredBy and row range, chance, bySource, rarity, connected, stacksOnSelf, votes and upgrades, gained, pattern and unremovable, changed, counter value, ifTarget |
| CL-16 | 4 Martial, Frontier | 4 | triggered, direction random, reach circle without in-range check, modify guild |
| CL-17 | 5 councillors, modifiers | 12 | off-board pieces, vote, minVotes, councilMult, neighbours tags and terrain, perAround, byMove, coveredBy filter, paints, paint and Wild, Ghost swap, modify sign |

**No new Do word was needed.** The 5 Do words (add, boost, change, activate, modify) carried every item; by registry kind the 50 additions are 28 parameters (settings, value sources, counters), 7 when entries, 7 filter entries, 3 row keys, 2 rule keys, 2 reaches and 1 derived terrain. Each entry names its forcing item and sample test in section 1.

**Read:** the action vocabulary is closed under the whole game; the growth is in *where*, *when* and *how much*. The reduce phase (if you start it) would try to fold settings into fewer, more general ones, for example the counters into one keyed counter, and onlyIf, ifTarget and minVotes into one condition word.

## 1. Word registry

Copy of `prototypes/combolands-sim/src/registry.js`. Test `every registry word has a sample test` checks each non-CL-5 entry.

| Kind | Words | Forced by | Approval | Sample |
|---|---|---|---|---|
| word (Do) | add, boost, change, activate, modify | CL-5 | CL-5 | none |
| when | placed, every, signal, passive | CL-5 | CL-5 | none |
| reach | adjacent, orth, range, self, here, direction, enclosed, event, global | CL-5 | CL-5 | none |
| filter | tags, notTags, building, kind, tileEmpty, tileOrOverwritable, terrain, neighbours, canBeActivated, guild | CL-5 | CL-5 | none |

| parameter | needs.max | Wizard's Tower | CL-12 | needs-max.test.js |
| parameter | potions (counter) | Wizard's Tower | CL-12 | counter-potions.test.js |
| rowKey | connects ('orth' Railway, 'all' Portal) | Portal | CL-12 | connects.test.js |
| filter | terrain alone (any piece on the tile) | Enclave | CL-12 | terrain-alone.test.js |
| when | removed with reach self | Treasure Chest | CL-12 | removed-self.test.js |
| when | scored event, filter amount >0 | Hideout | CL-12 | scored.test.js |
| terrain | shore, derived: an Ocean tile with land on any of its 8 neighbours (still Ocean) | Seaweed Farm | CL-14 | shore.test.js |
| filter | notKind | Fish Trap | CL-14 | not-kind.test.js |
| parameter | blueprints (counter, count only) | Reservoir | CL-14 | counter-blueprints.test.js |
| parameter | needs.global (town count) | Reservoir | CL-14 | needs-global.test.js |
| parameter | needs.adjacent.orth | Irrigation | CL-14 | needs-orth.test.js |
| parameter | boost per target, to self | Fruit Orchard | CL-14 | boost-self.test.js |
| when | grown signal (own rule transformed the piece) | Windmill | CL-14 | grown.test.js |
| parameter | change create kind 'target' (copy, placedOn of the copy) | Gardener's Cottage | CL-14 | create-copy.test.js |
| parameter | excludeEvent | Harvester | CL-14 | exclude-event.test.js |
| parameter | boost value 'ownMultAbove1' | Fishing Hut | CL-14 | own-mult-above-1.test.js |
| parameter | needs.range { r, allTerrain } | Trawler | CL-14 | needs-range.test.js |
| parameter | modify what 'reach' (circle around the modifier) | Crane | CL-14 | modify-reach.test.js |
| parameter | add perEach | Clipper | CL-14 | per-each.test.js |
| parameter | piece counter 'stored', value sources 'eventAmount' and 'stored', reset | Warehouse | CL-14 | stored.test.js |
| parameter | add per 'distinctKind', includeSelf | Trading Post | CL-14 | distinct-kind.test.js |
| ruleKey | onlyIf (rule runs only if a select finds a target; activation skips it) | Plot | CL-15 | only-if.test.js |
| reach | coveredBy, with row key range (default noDuplicateRange) | Plot | CL-15 | covered-by.test.js |
| parameter | chance on a do step | Fountain | CL-15 | chance.test.js |
| parameter | bySource on a signal | Fountain | CL-15 | by-source.test.js |
| filter | rarity: tag filters match it (rarity.js from source) | Kitchen | CL-15 | rarity.test.js |
| reach | connected (orthogonal flood fill) | Town Hall | CL-15 | connected.test.js |
| rowKey | stacksOnSelf, boost per level | Obelisk | CL-15 | stacks-on-self.test.js |
| parameter | votes, upgrades (counters) | Statue, Mason | CL-15 | counter-votes-upgrades.test.js |
| when | gained signal, filter counter | Treasury, Circus, Bank | CL-15 | gained.test.js |
| filter | pattern; counter heirlooms; row key unremovable | Temple Wing | CL-15 | pattern.test.js |
| when | changed (create, remove, transform; transform now sends transformed) | Brewery, Fountain | CL-15 | changed.test.js |
| parameter | heirloomValue counter; add value { counter, times } | Vault, Reliquary | CL-15 | counter-value.test.js |
| parameter | ifTarget on a do step | Jeweller | CL-15 | if-target.test.js |
| when | triggered (runs only when another building activates it; Warehouse and Estate moved to it) | Field Hospital, Ash | CL-16 | triggered.test.js |
| parameter | direction 'random' (seeded rng) | Ballista | CL-16 | direction-random.test.js |
| parameter | modify reach whenInRange: false | Stable | CL-16 | reach-adjacent-circle.test.js |
| parameter | modify what 'guild'; guild filter reads it | Palisade | CL-16 | modify-guild.test.js |
| rowKey | off-board pieces: council and equipped areas (seat, castVote, equip) | every councillor and heirloom | CL-17 | offboard.test.js |
| when | vote with n list ('5+' = each from 5); a vote is a move or add to councilVote | Merchant | CL-17 | vote.test.js |
| ruleKey | minVotes (passive and signal rules) | Druid | CL-17 | min-votes.test.js |
| parameter | boost value 'councilMult' (vote table; Wild gets none) | 10 councillors | CL-17 | council-mult.test.js |
| filter | neighbours tags, neighbours terrain | Ranger, Harpoon | CL-17 | neighbours-tags.test.js |
| parameter | perAround { filter, each, range: 'own' } | Warrior, Honeypot, Harvest Basket | CL-17 | per-around.test.js |
| parameter | byMove on a signal; adjacent from 'event' | Warrior, Inventor, Statuette | CL-17 | by-move.test.js |
| filter | coveredBy { tags } | Inventor | CL-17 | covered-by-filter.test.js |
| parameter | paints (counter) | Artist | CL-17 | counter-paints.test.js |
| filter | paint on a piece, Wild (rainbow), painted | Rainbow Paint, Ingots | CL-17 | paint.test.js |
| parameter | Ghost Paint swap of a searched tag | Ghost Paint | CL-17 | ghost-paint.test.js |
| parameter | modify what 'sign' | Fawkes Mask | CL-17 | modify-sign.test.js |

Total CL-5 base: 28 entries (5 Do words, 4 when-kinds, 9 reaches, 10 filter keys). Row keys and parameters are listed in `words.js` (`ROW_KEYS`, `PARAMETER_KEYS`). After batch 1: 28 + 6 = 34. None of the 6 is a new Do word: 2 are wider meanings (terrain, removed), 2 are settings (needs max, connects as data), 1 a counter, 1 a signal. After batch 2: 34 + 15 = 49. Again no new Do word: 1 derived terrain, 1 filter key, 1 signal (`grown`), 1 counter, 11 settings or value sources on existing words. After batch 3: 49 + 13 = 62, still no new Do word: 2 reaches, 2 signals, 3 filter keys or row keys, 6 settings or counters. After batch 4: 62 + 4 = 66, still no new Do word: 1 when-kind, 3 settings. After batch 5: 66 + 12 = 78, still no new Do word: 1 structure (off-board pieces), 1 when-kind, 1 rule key, 4 filter widenings, 5 settings or counters.

## 2. Coverage

From `renderCoverage(coverageReport(fullRows))`, after batch 4: all 132 buildings (game-created rows omitted from the table). Nothing is held. Test `all 132 buildings present` checks the count.

| Guild | Building | Covered | Problems |
|---|---|---|---|
| Industrial | Nitrary | yes |  |
| Industrial | Stockpile | yes |  |
| Industrial | Outpost | yes |  |
| Industrial | Quarry | yes |  |
| Industrial | Lumberyard | yes |  |
| Industrial | Mine | yes |  |
| Industrial | Tool Shed | yes |  |
| Industrial | Sawmill | yes |  |
| Industrial | Smelter | yes |  |
| Industrial | Workshop | yes |  |
| Industrial | Blacksmith | yes |  |
| Industrial | Carpenter | yes |  |
| Industrial | Slums | no | uses custom |
| Industrial | Depot | yes |  |
| Industrial | Factory | yes |  |
| Neutral | Well | yes |  |
| Neutral | Lamppost | yes |  |
| Neutral | Wall | yes |  |
| Neutral | Railway | yes |  |
| Neutral | Plateau | yes |  |
| Neutral | Plaza | yes |  |
| Neutral | Scaffolding | yes |  |
| Neutral | Sewer | yes |  |
| Neutral | Town Bell | yes |  |
| Neutral | Way Station | yes |  |
| Neutral | Conduit | yes |  |
| Neutral | Post Office | yes |  |
| Arcane | Nomad's Wagon | yes |  |
| Arcane | Faerie Ring | yes |  |
| Arcane | Wizard's Tower | yes |  |
| Arcane | Portal | yes |  |
| Arcane | Enclave | yes |  |
| Rogues | Bandit Camp | yes |  |
| Rogues | Pirate Ship | yes |  |
| Rogues | Treasure Chest | yes |  |
| Rogues | Hideout | yes |  |
| Agricultural | Apiary | yes |  |
| Agricultural | Picker's Hut | yes |  |
| Agricultural | Farmyard | yes |  |
| Agricultural | Wheat Field | yes |  |
| Agricultural | Ranch | yes |  |
| Agricultural | Scarecrow | yes |  |
| Agricultural | Sunflower Field | yes |  |
| Agricultural | Composter | yes |  |
| Agricultural | Fruit Orchard | yes |  |
| Agricultural | Windmill | yes |  |
| Agricultural | Gardener's Cottage | yes |  |
| Agricultural | Harvester | yes |  |
| Agricultural | Reservoir | yes |  |
| Agricultural | Irrigation | yes |  |
| Agricultural | Grain Silo | yes |  |
| Agricultural | Granary | yes |  |
| Maritime | Fish Farm | yes |  |
| Maritime | Kelp Field | yes |  |
| Maritime | Ocean Shrine | yes |  |
| Maritime | Lighthouse | yes |  |
| Maritime | Canal | yes |  |
| Maritime | Fishing Boat | yes |  |
| Maritime | Fish Trap | yes |  |
| Maritime | Fishing Hut | yes |  |
| Maritime | Trawler | yes |  |
| Maritime | Seaweed Farm | yes |  |
| Maritime | Port | yes |  |
| Maritime | Crane | yes |  |
| Maritime | Clipper | yes |  |
| Maritime | Quay | yes |  |
| Maritime | Warehouse | yes |  |
| Maritime | Trading Post | yes |  |
| Civic | Park | yes |  |
| Civic | Church | yes |  |
| Civic | Graveyard | yes |  |
| Civic | Inn | yes |  |
| Civic | Plot | yes |  |
| Civic | Tax Collector | yes |  |
| Civic | Fountain | yes |  |
| Civic | Obelisk | yes |  |
| Civic | Temple North-West Wing | yes |  |
| Civic | Temple North-East Wing | yes |  |
| Civic | Temple South-West Wing | yes |  |
| Civic | Temple South-East Wing | yes |  |
| Civic | Kitchen | yes |  |
| Civic | Town Hall | yes |  |
| Civic | Statue | yes |  |
| Civic | Mason | yes |  |
| Civic | Treasury | yes |  |
| Commercial | Botanist's Stall | yes |  |
| Commercial | Gold Pan | yes |  |
| Commercial | Marketplace | yes |  |
| Commercial | Deli Stall | yes |  |
| Commercial | Grocer's Stall | yes |  |
| Commercial | Supplies Stall | yes |  |
| Commercial | Vineyard | yes |  |
| Commercial | Cotton Field | yes |  |
| Commercial | Apothecary | yes |  |
| Commercial | Lodging House | yes |  |
| Commercial | Balloon Trader | yes |  |
| Commercial | Brewery | yes |  |
| Commercial | Reliquary | yes |  |
| Commercial | Jeweller | yes |  |
| Commercial | Circus | yes |  |
| Commercial | Bank | yes |  |
| Commercial | Vault | yes |  |
| Martial | Barracks | yes |  |
| Martial | Training Ring | yes |  |
| Martial | Sparring Dummy | yes |  |
| Martial | Banner | yes |  |
| Martial | Archery Range | yes |  |
| Martial | Effigy Pyre | yes |  |
| Martial | Jousting Arena | yes |  |
| Martial | Arsenal | yes |  |
| Martial | Guard Tower | yes |  |
| Martial | Academy | yes |  |
| Martial | Galleon | yes |  |
| Martial | Fortress | yes |  |
| Martial | Field Hospital | yes |  |
| Martial | Ballista | yes |  |
| Martial | Stable | yes |  |
| Frontier | Woodcutter | yes |  |
| Frontier | Hunting Lodge | yes |  |
| Frontier | Herbalist | yes |  |
| Frontier | Herb Garden | yes |  |
| Frontier | Forester | yes |  |
| Frontier | Watch Tower | yes |  |
| Frontier | Stone Lantern | yes |  |
| Frontier | Shaman | yes |  |
| Frontier | Grove | yes |  |
| Frontier | Trapper's Lodge | yes |  |
| Frontier | Tannery | yes |  |
| Frontier | Witch's Hut | yes |  |
| Frontier | Shrine | yes |  |
| Frontier | Campfire | yes |  |
| Frontier | Palisade | yes |  |

fullRows: 144 rows (132 guild buildings plus game-created rows), 143 covered (Slums uses custom). Unknown kinds: none. Duplicates: none.

## 3. No source

Sources saved (2026-12-15, all deilru.com, in `source/`):

| File | URL | Holds |
|---|---|---|
| `buildings-guide-all-guilds.txt` | https://deilru.com/combolands-buildings-guide/ | all 132 buildings (Civic table: 14 entries, Temple Wing NW/NE/SW/SE as one entry) |
| `council-guide.txt` | https://deilru.com/combolands-council-guide/ | 15 councillors and votes |
| `triggers-guide.txt` | https://deilru.com/combolands-triggers-guide/ | trigger rules; Rainbow Paint and Ghost Paint text; one Ingots heirloom line |
| `guilds-guide.txt` | https://deilru.com/combolands-guilds-guide/ | partial heirloom list (Tome, Honeypot, Harvest Basket, Lumber Axe, Harpoon) |

Industrial and Neutral text in the new buildings file is word-for-word the same as `buildings-guide-industrial-neutral.txt` (checked 2026-12-15): no page change.

**No full source found** for paints, perks, heirlooms, potions. Searched:

| Search or URL | Result |
|---|---|
| web: `Combolands potions paints heirlooms perks list` | nothing on Combolands |
| web: `Combolands wiki heirloom` | nothing on Combolands; no wiki found |
| web: `"Combolands" steam guide potions paints` | Steam store page only (https://store.steampowered.com/app/4075620/Combolands/): "potions to manipulate the map", no list |
| deilru post sitemap | only buildings, council, guilds, triggers, guide index pages |
| https://deilru.com/combolands-guide-guide/ , https://deilru.com/combolands-guide/ | index pages, no item lists |

Not yet searched: Steam community guides page directly, developer patch notes, Discord (needs login). Rows for modifiers are written only from the lines above (Task 9).

## 4. Batch log

### Batch 1: Arcane (5) and Rogues (4), 2026-12-15

Written: 9 of 9. Covered now: 3 (Nomad's Wagon, Faerie Ring, Bandit Camp). Held, waiting on the owner gate: 6.

**Coverage check made stricter.** `validateRow` passed all 9 rows, but `week.js` would silently ignore part of 5 of them. `cover.js` now also checks: signal events the interpreter sends (`created`, `removed`, `ran`, `activated`), `needs` keys (`filter`, `min`), a `terrain` filter used without `tileEmpty` or `tileOrOverwritable`, counters `add ... to` can reach, and a removed piece listening to its own removal. Portal (empty rules, effect is all `connect`) still passes that check, so it is held by hand. Lesson: "the validator passes" is not "the program does it".

| ID | Forcing item | Source line | Proposal | Alternative | Inexpressible today? | Composite of existing words? | Visible to the player? |
|---|---|---|---|---|---|---|---|
| P1-a | Wizard's Tower | "Can't be built adjacent to any other building" | `needs` gets `max` (placement rule, CL-4 word): `{ adjacent: { filter: { building: true }, max: 0 } }` | filter flag `noneAdjacent` | yes: `needs` has only `min` | no | yes, placement is refused |
| P1-b | Wizard's Tower (also Wizard votes) | "gain 1 random Potion" | counter `potions` in state (counter is a CL-3 word; this adds an instance, not a word) | leave potions out: count it, no effect, until Task 9 finds potion text | yes: `add to` has no potions | yes, `add` | yes, item appears |
| P1-c | Portal | "Tiles adjacent to a Portal count as adjacent to every Portal" | `connect` as data: row key `connects: 'all'` (every piece of this kind joins one group; Railway is `connects: 'orth'`), replacing the Railway hard-code | add a second hard-coded tag `Portal` beside `Railway` | yes: connect is code, not data | no | no reach preview (CM depth note) |
| P1-d | Enclave | "Can only be placed on Ground next to a Sand tile" | `terrain` filter key also works alone: tests the tile's terrain, any piece on it (wider meaning of a CL-5 key) | `needs` gets `terrain` beside `filter` | yes: `terrain` only works with `tileEmpty` | no | yes, placement |
| P1-e | Treasure Chest (also Manure, Ruin in Neutral hazards) | "5 gold when removed" | the removed piece hears its own `removed` signal before it leaves (`reach: 'self'`) | new when-kind `removed` | yes: removed piece is gone before delivery | no | yes, gold |
| P1-f | Hideout | "Each time an adjacent building scores positive points" | event `scored` with the amount; filter key `amount: '>0'` | `ran` event plus value parameter `onlyPositive` | yes: no event carries score | no | yes, score pops |

Pirate Ship is written and passes, but creates Treasure Chest, so it waits on P1-e.

**Gate result (2026-12-15):** owner approved P1-a to P1-f as recommended (CL-12) and the stricter coverage check (CL-13). Each word has one sample test that failed first and passes now (`test/samples/`). Notes: Enclave's `+0.2 Enchantment` uses the existing `enchant` stub, which still has no effect in play (Pass 2 open question); Portal shares adjacency like Railway (triggers guide: "Railway, Way Station and Portal extend adjacency along the track"). Batch 1: 9 of 9 covered.

### Batch 2: Agricultural (16) and Maritime (16), 2026-12-15

Written: 32 of 32. Covered now: 13 (Agricultural: Apiary, Picker's Hut, Farmyard, Wheat Field, Ranch, Scarecrow, Sunflower Field, Composter; Maritime: Fish Farm, Kelp Field, Ocean Shrine, Lighthouse, Canal). Held: 19 (Granary only waits on Cotton Field and Vineyard from batch 3).

Added without a gate (kinds the source names as things on the map, plan step 3b): Flowers, Herbs, Berry Bush, Empty Bush, Fish in `NATURE_ROWS`; Manure and the grown forms of Wheat Field, Sunflower Field, Fruit Orchard in `rows/created.js` (not counted in any guild). A Crop is placed as its not-yet-grown form and grows by `change transform` into `<name> (grown)`. Neutral tests rerun: unchanged (Well still inert: no Crop placed in its test).

Readings, not proposals: Picker's Hut runs every week (source gives no timing); Composter's "end of the week" is tier `latest`; "Up to N per placement" (Irrigation, Kelp Field, Quay, Canal) is a draw rule, out of scope (CL-11). Sim gap found: Farmyard counts Plateau tiles as Ground, but `emptyLand` treats any base piece as not empty, so Plateau tiles are missed (pre-existing, not fixed).

| ID | Forcing item | Source line | Proposal (recommended) | Alternative | Inexpressible today? | Composite? | Visible? |
|---|---|---|---|---|---|---|---|
| P2-a | Fruit Orchard | "+1 to its own Mult for each adjacent Apiary" | `boost` gets `per: 'target'` and `to: 'self'` (like `add`) | a passive on Apiary boosting adjacent Fruit Orchards | yes | no | yes, Mult |
| P2-b | Windmill | "Each time an adjacent Crop grows and changes on its own" | a `grown` signal, sent when a piece's own rule transforms it | a generic `transformed` signal with a filter | yes: transform sends nothing | no | yes |
| P2-c | Gardener's Cottage | "copies 1 adjacent Nature onto an empty tile in range 3 whose terrain that building can go on" | `change create` with `kind: 'target'` (copy the picked piece), tile filter uses that kind's `placedOn` | one rule per Nature kind | yes | no | yes |
| P2-d | Harvester | "excluding the building that set it off" (the created one) | setting `excludeEvent: true`: leave out the signal's subject | widen `excludeSource` to mean both | yes: only the creator is left out | no | yes |
| P2-e | Reservoir, Grain Silo, Port | "gain an Irrigation Blueprint", "gain 1 Blueprint", "Plateau Blueprint with 2 uses" | counter `blueprints` (count only, like potions) | one counter per blueprint kind | yes | yes, `add` | yes |
| P2-f | Reservoir, Irrigation, Quay | "no Reservoir in your town", "a Reservoir is in your town" | `needs` gets `global: { filter, min, max }` (town count) | a placement setting `uniqueInTown` plus `requiresInTown` | yes: needs counts adjacent only | no | yes, placement |
| P2-g | Irrigation, Quay | "Built connected to a Reservoir or Irrigation (doesn't connect diagonally)" | `needs.adjacent` gets `orth: true` | reuse `connects: 'orth'` for placement | yes | no | yes |
| P2-i | Fishing Boat, Fishing Hut, Trawler, Seaweed Farm, Port, Crane, Quay | "Placed on: Shoreline" | **needs your answer: what is Shoreline?** Recommended: a 4th terrain `shore` on the map | derived: an Ocean tile next to land | yes: 3 terrains only | no | yes |
| P2-j | Fish Trap, Trawler, Fishing Hut | "(excluding other Fish Traps)" | filter key `notKind` | `notTags` plus a tag per building | yes | no | yes |
| P2-k | Fishing Hut | "Adds the part of Fishing Hut's own Mult above 1 to the Mult of Fishing" | `boost` value source `'ownMultAbove1'` (a value read from the game is a setting, CL-4) | not modelled | yes | no | yes, Mult |
| P2-l | Trawler | "Built on a tile where all of range 2 around it is Ocean or Shoreline" | `needs` gets `range: { r, allTerrain }` | placement setting `openWater: 2` | yes | no | yes |
| P2-m | Crane | "that Ship's range gains a range-7 circle centered on the Crane" | `modify what: 'reach'` adding a circle around the modifier, on Ships whose range holds it | custom (not covered) | yes | no | no preview |
| P2-n | Clipper | "1 gold for every 3 ... (remainder rounded down)" | `add` setting `perEach: 3` | value source `floor(targets / 3)` | yes | no | yes |
| P2-o | Warehouse | "stores that score ... when triggered, releases it all at once" | a counter on the piece (CL-4) filled from the `scored` amount after Mult, released by `add` with value source `'stored'`, then reset | custom (not covered) | yes | partly | yes |
| P2-p | Trading Post | "+10 for each differently named building in range 5 ... itself included" | `add` with `per: 'distinctKind'`, `includeSelf` | not modelled | yes | no | yes |

**Gate result (2026-12-15):** owner approved P2-a to P2-p as recommended (CL-14). P2-i answer: **Shoreline is an Ocean tile next to land** (a derived terrain, not the recommended 4th terrain). Build order for next session: P2-i, P2-j, P2-e, P2-f, P2-g first (they unblock most held rows), then P2-a to P2-d, P2-k to P2-p. Each needs its sample test, failed first.

**Build (2026-12-15, later):** all 15 words built, each sample test seen failing for the right reason first, then passing. Held rows filled and moved into the guild arrays; only Granary stays held. Suite 131/131; `fullRows` 71 rows, 70 covered (Slums custom). Notes from the build:
- Fish now has `placedOn: ['ocean']` (P2-c copies read the copy's `placedOn`).
- Grain Silo gains a Blueprint only with an adjacent Farm (`per: 'target'`, pick 1).
- Warehouse release is a `placed` rule: it adds 0 when built and runs again on each activation ("when triggered"); no new when-kind.
- The `scored` event also carries `amountAfterMult` (raw x Mult at run time).
- Range leaves out the piece's own tile (already the rule), so Clipper and Port do not count themselves.
- Well (Neutral) now has its Crop rule (same as Reservoir); it is inert in the Pass 2 slice, which has no Crops. The neutral test now checks behaviour (no effect without a Crop) instead of an empty rule list.

### Batch 3: Civic (17) and Commercial (17), 2026-12-15

Written: 34 of 34 (Temple Wing as 4 rows). Covered now: 15 (Civic: Park, Church, Graveyard, Inn; Commercial: Botanist's Stall, Gold Pan, Marketplace, Deli Stall, Grocer's Stall, Supplies Stall, Vineyard, Cotton Field, Apothecary, Lodging House, Balloon Trader). Held: 19 (Civic 13, Commercial 6). Granary (batch 2) is now built: Cotton Field and Vineyard exist. `fullRows`: 89 rows, 88 covered (Slums custom). Suite 133/133.

Added without a gate (plan step 3b): grown forms of Vineyard and Cotton Field (`rows/created.js`); house stages Hut, Homestead, Tenement, Townhouse, Estate as game-created rows (held with Plot; the source says they only come from a Plot changing).

Readings, not proposals: Inn's effect changes the next draw (out of scope, CL-11), so its row has no rule; only its placement rule is modelled. Apothecary's "Nature in range 3 gives 1 gold when removed" is read as the Apothecary hearing that removal (no rule handed to other pieces). Graveyard's "only when you have a free consumable slot" is out of scope. Park's "counts as Common" waits on P3-e; only Residence is modelled.

| ID | Forcing item | Source line | Proposal (recommended) | Alternative | Inexpressible today? | Composite? | Visible? |
|---|---|---|---|---|---|---|---|
| P3-a | Plot and house stages | "if ... within range of or adjacent to ... it gains points and moves to the next stage. If another building triggers it, ... even without meeting the condition" | rule key `onlyIf: { select }`: the rule runs only if that select finds a target; skipped when the run is an activation | two rules, one every-week with the check, one placed rule for activation (Warehouse trick) | yes: an every rule always runs its effects | no | yes |
| P3-b | Plot and house stages | "within range of, or adjacent to, the building its stage needs" (Fountain: "Its range as an Irrigator is 2") | reach `coveredBy`: pieces whose own range holds this tile, plus adjacent; needs a row key `range` (the building's shown range; default its `noDuplicateRange`) | read as adjacent only (drops Fountain's range 2, Kitchen's range 4) | yes | no | yes, range preview |
| P3-c | Fountain, Brewery | "10% chance of 1 gold", "50% chance to trigger" | setting `chance: 0.1` on a do step (rng) | expected value: 0.1 gold per event | yes | no | yes |
| P3-d | Fountain | "Each time an adjacent building causes a change" | signal setting `bySource: true`: reach is tested on the source piece, not on the changed tile | not modelled | yes | no | yes |
| P3-e | Kitchen, Park | "+10 for each Common", "counts as ... Common" | row key `rarity` (Common, Uncommon, Rare, Masterwork) and filter `tags` also matching rarity, so `modify tags` can add Common | separate filter key `rarity` plus `modify what: 'rarity'` | yes: rows carry no rarity | no | yes |
| P3-f | Town Hall | "+50 for each connected Residence" (connections orthogonal) | reach `connected`: orthogonal flood fill through pieces that match the filter | count orthogonally adjacent only | yes | no | yes |
| P3-g | Obelisk | "Building it on top of another Obelisk gives adjacent buildings another +0.5 Mult" | row key `stacksOnSelf: true`: placing on the same kind adds 1 to a piece counter `level`; boost value source `'perLevel'` | new piece on top, both boosting (double count is the same number) | yes | no | yes, Mult |
| P3-h | Statue, Mason | "gain 1 vote", "gain 1 random Building Upgrade" | counters `votes`, `upgrades` (count only, like potions) | one counter `consumables` | yes | yes, `add` | yes |
| P3-i | Treasury, Circus, Bank | "Each time another building ... earns gold", "gains a Reroll or Remove" | signal `gained` sent when a rule adds to a town counter, carrying `counter` and amount; filter `counter: [...]` | one signal per counter (`goldEarned`, ...) | yes: adds to counters send nothing | no | yes |
| P3-j | Temple Wing x4 | "Build all 4 adjacent to each other in the correct positions to gain a special Legendary heirloom. Built wings can't be removed" | placed rule with filter `pattern` (2x2, each wing at its corner) adding 1 to counter `heirlooms`; row key `unremovable` | custom (not covered) | yes | no | yes |
| P3-k | Brewery, Fountain | "Each time a building changes in range 2" | signal `changed`, sent for every create, remove and transform | listen to `created`, `removed`, `grown` with three rules (misses transforms by others) | yes: no transform signal | no | yes |
| P3-m | Reliquary, Jeweller, Vault | "points equal to the total sell value of your equipped heirlooms x30", "raises the sell value ... by 1", "points equal to your gold x10" | counter `heirloomValue`; `add` value source `{ counter: 'gold' }` times the value | not modelled | yes | no | yes |
| P3-n | Jeweller | "by 3 if the removed building is Luxury" | do-step setting `ifTarget: { filter }`: the step runs only if the rule's picked target matches | two rules with different filters (picks twice, wrong) | yes | no | yes |

There is no P3-l (folded into P3-k).

**Gate result (2026-12-15):** owner approved P3-a to P3-n as recommended (CL-15).

**Build (2026-12-15, later):** all 13 words built, each sample test seen failing first (two of my tests first passed for the wrong reason and were fixed: by-source made no Forest, only-if was checked before the Plot was due). All 34 rows run; nothing held. Suite 147/147; `fullRows` 113 rows, 112 covered (Slums custom). Notes:
- Passive targets match base tags only (row tags plus rarity). Park's "Nature counts as Common" selected Nature through tags that passives themselves grant: a loop (stack overflow). Ocean Shrine had the same latent loop. Cost: a counts-as tag never feeds another passive (for example a Quay-made Ship is not cut by a Lighthouse).
- Rarity comes from `src/rows/rarity.js`, generated from the source (129 names; Temple Wing covers its 4 rows; grown forms take the base rarity).
- Well has `range: 1` (it irrigates adjacent only), so the coveredBy default (noDuplicateRange 4) does not apply to it.
- A rule whose onlyIf fails does not run at all (no log, no 'ran' signal); its every-timer still resets.
- 'changed' is matched at delivery (created, removed, transformed); transforms now send 'transformed', so old event lists only gained this one type.
- 'gained' is sent for any positive add to a town counter, at the earner's tile.
- Unremovable pieces are skipped by change remove and by create-over.

### Batch 4: Martial (15) and Frontier (15), 2026-12-15

Written: 30 of 30. Covered now: 25 (Martial 12, Frontier 13). Held: 5 (Field Hospital, Ballista, Stable, Campfire, Palisade) plus the game-created Ash. Suite 151/151; `fullRows` 138 rows (guild rows plus game-created rows), 137 covered (Slums custom).

Added without a gate (plan step 3b): Ash (source "Buildings the Game Creates": what Campfire turns into), held with Campfire.

Readings, not proposals: Witch's Hut "including when Witch's Hut itself is built" is a second, placed rule (a range never holds its own tile). Watch Tower's "Plateau tiles" are missed by the existing `emptyLand` gap (same as Farmyard). Galleon and Shaman count by guild (`guild` filter). Palisade's "Up to 9 per placement" is a draw rule (CL-11).

| ID | Forcing item | Source line | Proposal (recommended) | Alternative | Inexpressible today? | Composite? | Visible? |
|---|---|---|---|---|---|---|---|
| P4-a | Field Hospital, Ash | "When it triggers, +0.2 Mult ...", "turns back into Campfire when triggered" | when-kind `triggered`: the rule runs only when another building activates it (Warehouse and Estate move to it too) | keep the placed-rule trick (runs once on build as well: wrong for Field Hospital) | yes | no | yes |
| P4-b | Ballista | "turns to a random direction and triggers the 1 tile it faces" | reach `direction` takes `direction: 'random'` (seeded rng, one of four) | four rules with chance 0.25 (not exclusive, wrong) | yes | no | yes, facing |
| P4-c | Stable | "An adjacent building that has a range gains a range-4 circle centered on the Stable. Doesn't affect other adjacent Stables" | `modify what: 'reach'` setting `whenInRange: false` (Crane keeps the in-range check) | a second modify word | yes: P2-m adds the circle only when the modifier is in range | no | yes, range preview |
| P4-d | Palisade | "Tiles enclosed by Palisade count as Frontier instead of their original guild" | `modify what: 'guild'`; the `guild` filter reads it (like counts-as tags) | a Frontier tag (but Galleon and Shaman count by guild) | yes | no | yes |

**Gate result (2026-12-15):** owner approved P4-a to P4-d as recommended (CL-16).

**Build (2026-12-15, later):** all 4 words built. The `triggered` sample first passed for the wrong reason: activation already ran any non-passive rule, so only the validator lacked the word; the test now also checks the row validates, and it failed on that first. All 30 rows run; nothing held; Ash built. Warehouse release and Estate now use `triggered` (no longer the placed-rule trick). Suite 157/157; `fullRows` 144 rows (132 guild buildings), 143 covered (Slums custom).

### Batch 5: councillors (15) and modifiers with source text (16), 2026-12-15

Written: 15 councillors (`src/rows/council.js`) and 16 modifiers (`src/rows/modifiers.js`: 7 Tomes, Honeypot, Harvest Basket, Lumber Axe, Harpoon, Ingots, Fawkes Mask, Statuette, Rainbow Paint, Ghost Paint). Covered now: 0; all are held. They are outside `fullRows`, so building totals do not change (132).

Out of scope (CL-11: draws, shop, consumable slots, milestones): Wizard and Spymaster vote 1 (buildings join the draws), Politician vote 4 (re-pick guilds), Merchant vote 4 (shop price), Artist slots, Spymaster Bribe, Hourglass, Crystal Ball, Bookshelf, Rainbow Flag, Fertilizer's draw-free placement, Missive and Lost Crown (votes through slots). Hazards are not modelled, so the Witch's Hazard parts stay out. Heirlooms named only as rewards (Captain's Hat, Scythe, Jester's Hat, Jewellery Box) have no text: count only.

Category finding: every item here has **no tile**. The 5 words reach tiles, so none of them can hold "a councillor with 4 votes" or "an equipped heirloom". P5-a is the one structural proposal; the others are small and ride on it.

| ID | Forcing item | Source line | Proposal (recommended) | Alternative | Inexpressible today? | Composite? | Visible? |
|---|---|---|---|---|---|---|---|
| P5-a | every councillor and equipped heirloom | "Votes are counted per councillor"; "Tome: a constant +0.5 Mult on that guild's buildings" | off-board pieces: a `council` and `equipped` area in the state holding pieces with counters (`votes`); their rules use `reach: 'global'`; a councillor piece appears on its first vote | one counter per councillor and a custom handler per item | yes: every piece stands on a tile | no | yes, council and heirloom panels |
| P5-b | all 15 councillors | "Vote 1, vote 3, and each vote from 5 on give 5 gold"; "Vote 2 / Vote 4" | when-kind `vote` with `n: [1, 3, '5+']` (fires when its own vote count reaches one of these) | one rule per count, `n` a single number | yes | no | yes |
| P5-c | vote-4 lasting effects (Druid, Admiral, Ranger, Witch, Merchant 2+) | "Nature also counts as Sacred", "Ship range +2" | passive setting `minVotes: n` (active while the source has n votes or more) | transform the councillor piece per vote level | yes | no | yes |
| P5-d | 10 councillors with Mult | "1 vote +0.25 ... 6 or more votes +0.25 per vote"; "These buildings don't receive councillor Mult" | boost value source `'councilMult'` (the vote table); row key `noCouncilMult` for the source's list (Irrigation, Railway, Wall, Campfire, Plaza); natural objects excluded by `building` | a fixed boost per vote | yes | no | yes, Mult |
| P5-e | Ranger vote 4 | "When Husbandry and Fishing are adjacent, both get +1.5 Mult" | filter `neighbours: { tags }` (has an adjacent piece with one of the tags), widening the CL-5 `neighbours` key | two passives with `adjacent` reach (counts per pair, wrong) | yes: neighbours only knows 'self' | no | yes |
| P5-f | Warrior vote 2 | "For every 3 adjacent Nature, Training range +1" | `modify` setting `perAround: { filter, each: 3 }` (the amount scales with matching neighbours of each target) | not modelled | yes | no | yes |
| P5-g | Warrior vote 4, Inventor vote 4, Statuette | "Each time you build Woodworking", "Building Engineering gives adjacent ... +0.1 Mult" | signal setting `byMove: true`: only creations by a placement move | treat every creation as building (wrong: effects create too) | yes: created events do not say who built | no | yes |
| P5-h | Inventor vote 2 | "Each time a building in a Provisioner's range triggers, 5% chance of Reroll +1" | filter `coveredBy: { tags }` on the signal subject (reuses the P3-b reach as a test) | not modelled | yes | no | yes |
| P5-i | Artist, Fool, Antiquarian rewards | "1 random Paint", "Blueprint pack", "Tome or Gem" | counter `paints`; packs and heirloom rewards count into `blueprints` and `heirlooms` | one counter per item kind | yes | yes, `add` | yes |
| P5-j | Rainbow Paint, Ghost Paint, Ingots | "Matches every category"; "-3 Mult to a building with paint applied" | piece field `paint` (`'rainbow'`, `'ghost'`, ...); Wild = tag and guild filters match it; filter `painted: true` | paints as tags | yes | no | yes |
| P5-k | Ghost Paint | "Changes the category the painted building searches for" | a painted piece's own filters swap one tag for another (`paint: { ghost: { from, to } }`) | not modelled | yes | no | yes |
| P5-l | Fawkes Mask | "flips the signs of the 3 Rogues buildings" | passive `modify what: 'sign'` (score x -1) on named kinds | custom (not covered) | yes | no | yes |

**Gate result and build (2026-12-15):** owner approved P5-a to P5-l as recommended (CL-17); all 12 built, each sample failed first. All 15 councillors and 16 modifiers run; nothing held. `itemRows` (buildings plus items) covers everything except Slums. Suite 172/172. Notes:
- No `noCouncilMult` key was needed: the opt-out list (Irrigation, Railway, Wall, Campfire, Plaza) already takes no Mult or has no councillor target tag. Wild buildings get no council Mult (source).
- Lumber Axe needed no new word: a passive `modify targets` now adds to the pick (it was only read as a counter).
- A vote from a rule picks its councillor: `matchingSeated` (Statuette), `randomOtherSeated` (Spymaster), `randomOther` (Politician; every council row counts as unlocked, unlocks being out of scope).
- Rainbow and Ghost Paint rows carry a `paint` key and no rules; `paintPiece` applies them.

**After this file:** the reduce phase cut the 78 words to 56 with behaviour unchanged, see [10-reduce-phase.md](10-reduce-phase.md).
