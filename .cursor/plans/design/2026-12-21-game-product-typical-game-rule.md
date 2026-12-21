# Game Product: rule for picking a typical game (2026-12-21)

Owner asked what decides the typical game for a genre or a genre pair. Before today there was no written rule; picks were judgment. This file is the rule, a review of current picks against it, and the pair coverage scan.

## Rule

```mermaid
flowchart TD
  A[Candidate game] --> B{P1 core loop visible in 10 min}
  B -- no --> X[Reject]
  B -- yes --> C{Mix only: P2 both genres in the core loop}
  C -- no --> X
  C -- yes --> D[Score P3 to P6]
  D --> E{Tie}
  E -- yes --> F[Newer game wins]
  E -- no --> G[Highest score is the pick]
```

| Priority | Test | Applies to |
|---|---|---|
| P1 | You see the genre's core loop within 10 minutes of play | typical and mix |
| P2 | Both genres matter in the core loop, not as a side feature | mix only |
| P3 | Reference game: founder or most copied | typical |
| P4 | Fame checked online: sales, review score, or awards | both |
| P5 | Playable today on PC or Switch (for the 20-30 min play step) | both |
| P6 | At least one design-analysis video exists | both |
| Tie-break | Newer game wins if equal | both |

A pair with no game passing P1 and P2 stays empty. No game is forced into a pair.

## Review of typical games (19)

P4 is **not checked online** for any game yet; only award lines in `docs/game-product/fact-check.md` were searched. Flags below are from judgment.

| Genre | Pick | Flag | Possible swap |
|---|---|---|---|
| Action | Devil May Cry 5 | ok | |
| Roguelike | Slay the Spire | P1/P3: it shows the deckbuilder sub-genre, not the plain roguelike loop | The Binding of Isaac or Hades |
| Simulation | Stardew Valley | ok (life/farm sim; genre is broad) | |
| Strategy | Civilization VI | ok | |
| Platformer | Celeste | P3: founder and most copied is Super Mario | Super Mario Bros. Wonder |
| Shooter | DOOM (2016) | ok | |
| Fighting | Street Fighter 6 | ok | |
| RPG | The Witcher 3 | ok | |
| Puzzle | Tetris | ok | |
| Adventure | The Walking Dead | P3: shows the narrative branch; point-and-click founders missing | keep, add a sub-genre card |
| Survival | Minecraft | ok | |
| Sports & racing | Mario Kart 8 | P1: shows racing only, no sports half | EA Sports FC as a second typical |
| Immersive sim | Dishonored | ok | |
| Horror | Silent Hill 2 | ok (remake 2024 playable) | |
| Rhythm | Beat Saber | P5: needs a VR headset | osu! or Rhythm Heaven |
| Party | Among Us | ok | |
| MOBA | League of Legends | ok | |
| Builder | Cities: Skylines | ok | |
| Visual novel | Steins;Gate | ok | |

**Owner approved swaps (2026-12-21), done:** Roguelike = The Binding of Isaac: Rebirth, Platformer = Super Mario Bros. Wonder, Sports & racing = EA Sports FC 24, Rhythm = osu!. Old picks kept as mixes: Slay the Spire (Roguelike + Strategy), Celeste (Action + Platformer), Mario Kart 8 (Sports + Party), Beat Saber (Action + Rhythm). 91 mixes.

## Review of mixes (87 games)

All pass P1 by judgment. P2 flags (one genre is mostly theme or side feature):

| Game | Pair | Flag |
|---|---|---|
| Overwatch | Shooter + MOBA | Hero shooter; MOBA lanes and items are absent. Borrows only hero roles |
| Bloodborne | RPG + Horror | Action RPG first; horror is setting more than loop |
| Coffee Talk | Simulation + Visual novel | Simulation part is thin (drink brewing) |
| Sunless Sea | Roguelike + Adventure | Roguelite with legacy, not strict roguelike |
| Contra, Metal Slug, Mega Man 2, Punch-Out!! | various | P5: playable only through collections or Nintendo Switch Online |

## Pair coverage scan

19 genres give 171 pairs. Before: 53 covered. Added 29 games for 29 empty pairs: **82 of 171 covered**.

```mermaid
flowchart LR
  A[171 pairs] --> B[53 covered before]
  A --> C[29 filled today]
  A --> D[89 still empty]
  D --> E[No well-known game passes P1 and P2]
```

Added today (pair: game): Action+Strategy: Mount & Blade II: Bannerlord; Action+Shooter: Max Payne; Action+Fighting: Streets of Rage 4; Action+Imsim: Deathloop; Action+MOBA: Smite; Roguelike+Adventure: Sunless Sea; Sim+Shooter: Arma 3; Sim+Adventure: Spiritfarer; Sim+Survival: This War of Mine; Sim+Horror: Five Nights at Freddy's; Sim+Builder: The Sims 4; Sim+Visual novel: Coffee Talk; Strategy+Survival: They Are Billions; Strategy+MOBA: Dota 2; Platformer+Horror: Inside; Platformer+Rhythm: Geometry Dash; Platformer+Builder: Super Mario Maker 2; Shooter+Adventure: Half-Life 2; Shooter+Rhythm: Metal: Hellsinger; Shooter+Party: Splatoon; Fighting+Sports: Punch-Out!!; Fighting+Party: Gang Beasts; RPG+Puzzle: Puzzle Quest; RPG+Horror: Bloodborne; RPG+Builder: Dragon Quest Builders 2; Puzzle+Horror: Amnesia: The Dark Descent; Puzzle+Party: Keep Talking and Nobody Explodes; Survival+Party: Lethal Company; Imsim+Horror: System Shock 2.

Still empty (89), mostly no real hybrid exists (for example MOBA + Visual novel, Sports + Horror). Candidates worth a second look: Action+Puzzle (Zelda dungeons), Strategy+Puzzle, Adventure+Visual novel (Life is Strange), Platformer+RPG, RPG+Visual novel, Strategy+Shooter.

Facts for the 29 new games (studio, year, platforms) come from memory and are logged "not searched" in `fact-check.md`. Videos: found by YouTube search, each ID checked by oEmbed; 3 wrong hits dropped (FNaF movie trailer, Puzzle Quest 3 trailer, fan-made System Shock 2 trailer).

## Fill-to-3 batch (owner approved, 2026-12-21)

Target: up to 3 games per common pair, plus empty pairs with a real example. 31 games added; 122 mixes; 83 of 171 pairs covered; words 96 (+ loot, extraction).

| Pair | Added |
|---|---|
| Action + RPG | Dark Souls, Diablo II |
| Action + Roguelike | Dead Cells, Vampire Survivors |
| Roguelike + Shooter | Enter the Gungeon, Returnal |
| Roguelike + Simulation | FTL |
| Roguelike + Platformer | Rogue Legacy |
| Shooter + Survival | DayZ, Escape from Tarkov |
| Shooter + RPG | Borderlands 2, Destiny 2 |
| Strategy + RPG | Fire Emblem: Three Houses, Divinity: Original Sin 2 |
| Strategy + Builder | Anno 1800, Age of Empires II |
| Survival + Builder | Terraria, Oxygen Not Included |
| Simulation + Strategy | Crusader Kings III |
| Simulation + Builder | Two Point Hospital |
| Simulation + Survival | Project Zomboid |
| Simulation + Sports | Gran Turismo 7 |
| Action + Adventure | Zelda: Breath of the Wild, God of War (2018) |
| Action + Shooter | Gears of War |
| Adventure + Survival | The Long Dark |
| Adventure + Horror | Outlast |
| Survival + Horror | Resident Evil 2 (2019) |
| Platformer + Puzzle | Fez |
| Puzzle + Adventure | Outer Wilds |
| Adventure + Visual novel (new pair) | Danganronpa: Trigger Happy Havoc |

Empty-pair candidates checked and left empty (no game passes P2 and P4): Action + Puzzle, Platformer + RPG, Strategy + Shooter (Natural Selection 2 too niche), RPG + Visual novel.
Videos: 3 wrong hits dropped (new Divinity reveal trailer, Fez trial trailer, Two Point let's play).

## Best-fit batch for empty pairs (owner request, 2026-12-21)

Owner: for pairs with no well-known game, pick the best real fit even if niche. 59 games added; **181 mixes, 142 of 171 pairs covered**. Weak fits carry a "Fit note" line in "Why it works" (Ace Combat 7, Sifu, Teamfight Tactics, Slay the Princess, Kingdom Two Crowns, Natural Selection 2, Darkstalkers).

Still empty (29): no real game found that has both genres in its core loop. sim+moba, shoot+vn, fight+surv, fight+imsim, fight+builder, puzzle+surv, puzzle+moba, adv+moba, surv+sport, surv+rhythm, surv+moba, surv+vn, sport+imsim, sport+horror, sport+vn, imsim+rhythm, imsim+party, imsim+moba, imsim+builder, imsim+vn, horror+rhythm, horror+moba, horror+builder, rhythm+moba, rhythm+builder, party+moba, moba+builder, moba+vn, builder+vn. (shoot+vn has Gal*Gun, skipped for sexual content.)

Videos: 11 wrong hits dropped; The Idolmaster has none (search button only); Theatrhythm and Monster Prom have one.
Card fix same day: long names clamp to 2 lines, smaller font over 18 characters (`xlong`), full name in tooltip.

## Outside-source check of the 19 typical games (2026-12-21)

Question from owner: would another builder pick the same typical games? Method:
- **Source A, Wikipedia:** count mentions of candidate games in each genre's English article (script `docs/game-product/tools/wiki-genre-counts.py`). Mentions measure how much the genre's history leans on a game; old founders score high.
- **Source B, web lists:** one search per genre for "best / most influential" lists (GamesRadar, GameSpot, OpenCritic, PC Gamer, Game Informer, AV Club and others). Records which titles recur.

| Genre | Our pick | Wikipedia top | Lists agree on | Verdict | Candidate swap |
|---|---|---|---|---|---|
| Action | Devil May Cry 5 | Space Invaders 7, Super Mario 4 (article covers all action) | Devil May Cry defined character action | Consensus (series) | |
| Roguelike | Binding of Isaac: Rebirth | Rogue 215, Angband 18, NetHack 17, Spelunky 7 | Spelunky most influential; Hades top score; Isaac 10M sales | Partial | Spelunky |
| Simulation | Stardew Valley | SimCity 2, The Sims 1 | The Sims, Stardew, Minecraft | Disagree | The Sims |
| Strategy | Civilization VI | Warcraft 7, Civilization 3 | Civilization named first | Consensus | |
| Platformer | Super Mario Bros. Wonder | Super Mario 38 | Mario dominates | Consensus | |
| Shooter | DOOM (2016) | Doom 6 | Doom most cited | Consensus (series) | |
| Fighting | Street Fighter 6 | Street Fighter 53 | Street Fighter II | Consensus (series) | |
| RPG | The Witcher 3 | Final Fantasy 31, Ultima 23, Diablo 20 | Final Fantasy VI, Baldur's Gate II, Dragon Quest III | Disagree | Final Fantasy (VI or VII) |
| Puzzle | Tetris | Tetris 4 | Talos Principle, Portal (no consensus) | Consensus (Wikipedia) | |
| Adventure | The Walking Dead | Myst 26, Colossal Cave 11 | Monkey Island, Grim Fandango | Disagree | The Secret of Monkey Island |
| Survival | Minecraft | Minecraft 5 | Minecraft | Consensus | |
| Sports & racing | EA Sports FC 24 | Sports: Pong 14, FIFA 14; Racing: Mario Kart 10 | Wii Sports, Madden | Partial | keep; note Mario Kart |
| Immersive sim | Dishonored | System Shock 15, Deus Ex 12 | Deus Ex top | Disagree | Deus Ex |
| Horror | Silent Hill 2 | Resident Evil 38, Silent Hill 15 | Resident Evil 2 first, Silent Hill 2 second | Partial | Resident Evil 2 |
| Rhythm | osu! | Guitar Hero 37, Rock Band 23 | Guitar Hero, Rock Band, PaRappa | Disagree | Guitar Hero (P5 weak: needs guitar controller) |
| Party | Among Us | Mario Party 6, Jackbox 6, Among Us 3 | Mario Party | Disagree | Mario Party |
| MOBA | League of Legends | League of Legends 9 | LoL biggest PC MOBA | Consensus | |
| Builder | Cities: Skylines | SimCity 19 | SimCity founder; Cities: Skylines strong | Partial | SimCity 4 |
| Visual novel | Steins;Gate | Ace Attorney 9, Higurashi 5 | Umineko, Fate/stay night, Steins;Gate | Partial | |

Result: 8 consensus, 5 partial, 6 disagree. Limits: Wikipedia counts favour old and long-running series; web lists are opinion; neither checks playability (P5).

**Owner decision on the outside-source check (2026-12-21):** RPG keeps The Witcher 3 (Final Fantasy is a J-RPG, a sub-genre, not the general RPG). Adventure becomes **Myst** (done; The Walking Dead moved to Adventure + Visual novel as a mix). All other typical games stay as picked. No consensus labels added.
