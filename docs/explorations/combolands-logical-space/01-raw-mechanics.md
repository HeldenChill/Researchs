# 01 — Raw Mechanics Log (Playbook Step 1)

Rule for this file: plain gameplay facts only. No theory labels, no model, no comparison with other projects. Every row carries a source tag. Every mechanic is **not runtime-verified**: there is no build and no source code; all facts are secondary.

Game version covered: v1.0.7a (16 Oct 2026) unless a row says otherwise.

## Source register

Access date for every web source: 2026-12-14. Trust tier: 1 official, 2 wiki or rules guide, 3 review or beginner guide, 4 forum or search snippet.

| ID | Title | URL or path | Type | Tier |
|---|---|---|---|---|
| S-1 | Combolands – Nghiên cứu chi tiết gameplay (imported Doc, rev 12) | `source/combolands-gameplay-detail.md` | Secondary summary | 3 |
| S-2 | Combolands – Nghiên cứu gameplay (imported page) | `source/combolands-gameplay-page.html` | Secondary summary | 3 |
| S-3 | Combolands Triggers Guide (deilru, v1.0.7a, dated 2026-11-29) | https://deilru.com/combolands-triggers-guide/ | Rules guide | 2 |
| S-4 | Combolands Council Guide: All 15 Councillors and Votes (deilru) | https://deilru.com/combolands-council-guide/ | Rules guide | 2 |
| S-5 | Combolands Buildings Guide: All 132 Buildings by Guild (deilru; first ~40k chars read verbatim, rest summarized) | https://deilru.com/combolands-buildings-guide/ | Rules guide | 2 |
| S-6 | Combolands How To Play (newgamewiki; many items marked "to confirm" by the site) | https://newgamewiki.wiki/combolands-roguelike-citybuilder/how-to-play | Rules guide | 2 |
| S-7 | Combolands wiki: Tenement and Ruins pages (search snippet only) | https://combolandswiki.com/buildings/tenement/ | Wiki | 2 |
| S-8 | v1.0.7 and Progress Update, SteamDB patch notes, 16 Oct 2026 | https://steamdb.info/patchnotes/25986775/ | Official patch notes | 1 |
| S-9 | v1.0.6 Jewellery Box and Blueprint stacking fixed, SteamDB, 28 Aug 2026 (title only) | https://steamdb.info/patchnotes/24989173/ | Official patch notes | 1 |
| S-10 | Steam forum: Optimal scaling for endless (search snippet only) | https://steamcommunity.com/app/4075620/discussions/0/582806854239885649/ | Forum | 4 |
| S-11 | GameCritics review, gameplay passages only (search snippet) | https://gamecritics.com/rorenado/combolands-review/ | Review | 3 |
| S-12 | Beginner guide, map and milestones (treyexgaming, search snippet) | https://www.treyexgaming.com/combolands-roguelike-citybuilder-beginner-guide-map/ | Beginner guide | 3 |
| S-13 | Steam store page, app 4075620 (as quoted by S-6 and S-1) | https://store.steampowered.com/app/4075620/Combolands/ | Official store | 1 |

Fetch failures: `combolandswiki.com/consumables/` (HTTP 403) and the S-10 thread body (HTTP 403). The consumables list and the forum detail are therefore incomplete.

## Raw mechanics log

### Run structure

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-1 | A run is a sequence of milestones; each has a population quota and a limited number of weeks | 10 milestones, 8 weeks each (S-1, S-11); S-6 gives no count | [S-1] [S-6] [S-11] |
| CM-2 | Quota rises from milestone to milestone; higher ranks raise it further | Rank Baron and above: quota +20% | [S-1] |
| CM-3 | Missing a quota does not end the run at once; extra weeks are spent from a limited pool for the whole run | Pool size unverified | [S-1] [S-11] [S-12] |
| CM-4 | Reaching a quota before the weeks run out ends the milestone early and pays a small gold bonus | Gold amount unverified | [S-6] [S-12] |
| CM-5 | Win: clear all milestones. Loss: out of weeks below quota | | [S-1] |
| CM-6 | Endless mode continues after the last milestone | Endless round score 225 (S-4) | [S-1] [S-4] |
| CM-7 | End-of-run screen converts the run's score into guild XP for the two chosen guilds and Neutral, also on a loss | | [S-1] |
| CM-8 | A "Milestone Score" (separate from population) is 25 × milestone number, +10% per week finished early, ×0.5 if the chosen councillor quest failed | Example: milestone 3, 75, becomes 38 on a failed quest | [S-4] |

### Turn (one week)

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-9 | Each week the player is offered a hand of building cards drawn from the pool of the two chosen guilds plus Neutral | 3 choices | [S-1] [S-6] |
| CM-10 | The player places exactly one building per week on a free cell | 1 | [S-1] |
| CM-11 | The whole hand may be discarded for gold | 1 gold | [S-1] |
| CM-12 | Rerolls exist and are limited; some buildings grant rerolls and removes (Wheat Field grants 1 reroll and 1 remove when it grows) | Stock size unverified | [S-1] [S-5] |
| CM-13 | Wall places up to 6 pieces in one action; "Skip Remaining" drops the rest | 6 | [S-3] |
| CM-14 | Placing ends the week; the calendar advances one week and due buildings fire | | [S-1] |
| CM-15 | Blueprint places a building without spending a week | | [S-1] |

### Resolution inside a week

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-16 | End-of-week order: on-place effects of buildings built this week, then heirlooms, then end-of-week triggers | | [S-3] |
| CM-17 | Chains are processed last-in, first-out; a mid-chain trigger, its scoring and any construction run before the rest of the queue | | [S-3] |
| CM-18 | End-of-week triggers run in five priority tiers: earliest, slightly early, standard, slightly late, latest; order inside a tier is random each week | Earliest: Wheat Field, Sawmill, Carpenter, Smelter, Blacksmith, Pirate Ship, Ballista, Factory. Latest: Lumberyard, Picker's Hut, Campfire, Mine | [S-3] |
| CM-19 | Each building may run at most a fixed number of times per week | Default 10; Mason, Wizard's Tower, Grain Silo, Factory, Lodging House, Enclave, Statue 1; Graveyard 3 | [S-3] [S-5] [S-7] |
| CM-20 | A run counts against the cap only if it returns a positive value; some buildings (Fish Trap, Marketplace) count even with zero targets | | [S-3] |
| CM-21 | Activation Philtre triggers a building without ending the week and does not count against the cap | | [S-3] |
| CM-22 | Deleting and rebuilding a building gives it a fresh cap | | [S-10] |
| CM-23 | 59 buildings cannot be triggered by other buildings (Campfire, Wall, Plaza, Railway, Irrigation among them) | 59 | [S-3] |

### Trigger, reach and effect of buildings

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-24 | Trigger kinds: when created; every N weeks; whenever an event happens (another building fires, a reroll, gold earned, a removal); passive; when triggered by another building | | [S-1] [S-3] |
| CM-25 | Adjacent means the 8 surrounding cells including diagonals; range 1 means the 4 orthogonal cells | Range tile counts 2: 20, 3: 36, 4: 60, 5: 96 | [S-3] [S-5] |
| CM-26 | Walls, Palisade, Railway, Irrigation, Quay, Slums and Town Hall connect orthogonally only | | [S-5] |
| CM-27 | Railway, Portal and Way Station extend adjacency along the track | | [S-1] [S-3] |
| CM-28 | Some buildings ignore range and adjacency for their trigger target (Drafting Ruler, Marketplace with Bolt of Silk) | | [S-3] |
| CM-29 | Buildings look only for targets that carry a matching category | Categories seen: Nature, Husbandry, Residence, Farm, Crop, Irrigator, Monument, Sacred, Healing, Training, Entertainment, Engineering, Manufacturer, Provisioner, Trader, Luxury, Fortification, Fishing, Ship, Woodworking, Ruins, Arcane, Infrastructure, Stall, House | [S-5] |
| CM-30 | Effects: add score per matching target; add Mult to targets; transform a building into another; create or remove tiles or buildings; trigger other buildings; make gold, rerolls or removes | Barracks +10 per nearby rock; Monument +50 per Residence linked to Town Hall | [S-1] [S-5] |
| CM-31 | Many buildings forbid a duplicate within range N; exceptions: next to a Plaza, an active guild heirloom (next 5 buildings of that guild), Bouquet, Nesting Dolls | | [S-5] |
| CM-32 | Some resources regrow on a counter (berry bush); Fountain on a plot becomes a House after some weeks; houses upgrade further | | [S-1] |
| CM-33 | Direction matters for some buildings: Temple has 4 fixed wings, Conduit passes triggers in one direction, Ballista fires in a random direction | | [S-1] |

### Scoring

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-34 | A building's score for one run is the sum of its effect values, negatives included, times its Mult, rounded (exact .5 to even) | | [S-3] |
| CM-35 | Mult starts at 1; every Mult source is added | Wall +3 gives ×4 | [S-3] |
| CM-36 | Stacking of two or more Mult sources on one building | Marked untested by the source | [S-3] |
| CM-37 | Wall gives +3 Mult to fully enclosed tiles; enclosing one tile takes 8 walls; walls do not block range | +3; 8 | [S-3] |
| CM-38 | Several items and buildings do not take Mult (Nature resources, Irrigation, Railway, Campfire, Wall, Plaza, Temple wings, others) | | [S-4] |
| CM-39 | The week total is multiplied by an Enchantment multiplier that drops 0.1 per week and stops at 1 | | [S-3] |
| CM-40 | Score can go negative; no floor | Bandit Camp −150, Pirate Ship −100, Hideout −100 per adjacent positive score | [S-3] |

### Guilds

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-41 | The player chooses 2 of 7 main guilds per run; the draw pool is those two plus Neutral | 21 pairs | [S-1] [S-6] |
| CM-42 | Building counts per guild | Agricultural 16, Civic 17, Commercial 17, Maritime 16, Industrial 15, Martial 15, Frontier 15, Neutral 12; Arcane 5; Rogues 4; total 132 | [S-5] |
| CM-43 | Each guild has its own level; levels unlock buildings and heirlooms | | [S-1] |
| CM-44 | Secret guild Rogues: unlocked through Spymaster votes after a gold quest (75 gold in one milestone); Rogues buildings are drawn only once Spymaster has votes | 75 gold | [S-1] [S-3] [S-4] |
| CM-45 | Secret guild Arcane: Jewellery Box, 8 gems while holding it, sell for Lost Crown, sell Lost Crown for a Wizard vote | 8 | [S-1] |
| CM-46 | Guild unlock conditions | Martial after 1 run; Maritime after 45 heirlooms equipped; Civic after 30 consumables used; Commercial after 200 total gold earned; Industrial after 2,000 buildings built | [S-5] |

### Economy, shop and items

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-47 | Gold sources: Commercial buildings, discard hand, Gold Ore on removal, Composter on adjacent Manure removal, Merchant votes | Gold Pan plus Marketplace about 20 gold per week (claim) | [S-1] [S-4] |
| CM-48 | Shop opens between milestones once unlocked; refresh costs gold | Refresh 5 gold | [S-1] |
| CM-49 | Shop goods: heirlooms (passive for the run, limited slots), blueprints, potions, building upgrades, paints, off-guild building cards, rerolls, chests | | [S-1] |
| CM-50 | Consumable slots shared by potions, paints and blueprints | 3 at start; Artist votes 2 and 4 add 1 each | [S-4] |
| CM-51 | Ghost Paint changes the category a building searches for, not its own category; Rainbow Paint makes a building match every category | | [S-3] |
| CM-52 | Potions change the map or place a copy of a building | | [S-1] |
| CM-53 | Remove is an item granted by some buildings and votes; hazard removal costs gold | Hazard removal 5 gold | [S-5] |
| CM-54 | Heirloom examples: Gold Nugget (new ore 50% Gold Ore), Diamond Pick (Quarry yields ore), Ingots (−3 Mult to painted buildings), Fawkes Mask (flips the sign of Rogues buildings) | | [S-1] [S-3] |

### Council

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-55 | Councillors offer quests from the 2nd milestone; the player picks 1 of 3 (difficulty 1 to 3); success gives a reward plus 1 vote | | [S-4] |
| CM-56 | Votes per councillor stack and unlock perks; 10 of 15 councillors give Mult by vote count | Mult by votes 1 to 7: +0.25, +0.25, +0.5, +0.5, +0.75, +1.0, +1.25 | [S-4] |
| CM-57 | Seat cap 7 for the draw; items and quests can push past it | | [S-4] |
| CM-58 | Councillors unlock by Neutral level from level 3 | | [S-4] |
| CM-59 | Perk examples: Druid makes Nature count as Sacred at 4 votes; Ranger makes trees count as Frontier; Merchant 5 gold on votes 1, 3, 5+; Spymaster vote 4 allows paying gold to finish a milestone at once | | [S-1] [S-4] |
| CM-60 | Quest reroll free once, then +1 gold each | | [S-4] |

### Ranks, hazards and meta

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-61 | 10 ranks of rising difficulty | 10 | [S-1] [S-13] |
| CM-62 | Hazards: random building transformation, placement restrictions, building removal; weekly hazards appear with difficulty | | [S-1] [S-6] |
| CM-63 | Rank penalties: dearer shop, lower building scores, some buildings vanish after 8 weeks | | [S-1] |
| CM-64 | The shop is locked in the first runs | | [S-1] |
| CM-65 | Guild Progress screen: 8 level bars, milestone stars, a 21-cell victory board per guild pair | | [S-1] |

### Island

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-66 | Each run takes place on a generated island with forest, rock, flowers, berry bushes, water, walls, rails and plots | Generated since June 2026 | [S-1] |
| CM-67 | Maritime buildings go on water; some buildings add or remove land | | [S-1] |
| CM-68 | Buildings may be built outside the buildable area in some cases (unconfirmed) | | [S-10] |

### Presentation and feedback

| ID | Mechanic | Numbers | Sources |
|---|---|---|---|
| CM-69 | Score counts up with a ticking sound; on big combos small building icons drop onto the counter | | [S-1] |
| CM-70 | No preview of a building's reach before placement; tooltips small; mouse only | | [S-1] |
| CM-71 | Since v1.0.5 a Compendium lists buildings and heirlooms; v1.0.7 adds readable font and pixel-perfect scaling | | [S-8] |
| CM-72 | v1.0.7 fixed Tax Collector not targeting Rainbow-painted buildings | | [S-8] |
