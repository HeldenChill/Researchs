# Forest_Bloom · Event feedback study, thirteen sets · 2026-12-25 and 2026-12-26

**Resume here for event feedback.** A standalone page where each event a tree can hear can be pressed and watched, in thirteen feedback sets, with a real chain. Eight of the thirteen sets are also in the game page.

Absolute path: `G:\Projects\Researchs\docs\explorations\forest-bloom-word-game\event-feedback.html` ([open](../docs/explorations/forest-bloom-word-game/event-feedback.html)). It opens straight in a browser, no server.

## Newest: the eight Spark sets are in the game page (2026-12-26)

**Resume here.** Owner: "adding all these event feedback to breach-trees.html for me, and a dropdown to select event". Built: dropdown **Events** at the side of the [game page](../docs/explorations/forest-bloom-word-game/breach-trees.html), sets 6 to 13 plus "as before". A choice replays the last move and is kept in the browser. Starts on Spark, icon. **Not judged yet**, no set picked. Uncommitted.

- **Order in the game changed while a set is chosen:** a death, clearing or birth that a tree heard is now shown right before its news. Before, all trees flashed first and the causes came after the score. Causes nobody heard stay where they were. "As before" keeps the old order.
- A tree woken by several trees gets a light from each, but one icon.
- Root: far roots hang on nearer trees, since the Aspen can wake 15 trees at once and 15 single roots were a mess.
- Sets 1 to 5 are not in the game. Loud needs a dark board, Track needs a strip.
- Code: `heardIn()` in `tally.js` (who heard what), `on` and `source` of each fire in `forest.js`, `newsOf()` in `event-beats.js`, drawing for both pages in `spark-art.js`, `tellWave()` and `drawNews()` in `breach.js`. The simulator only hands the listeners to its `onEvent` hook, no rule changed.
- Check: `feed-check.mjs` plays every choice on the page (`ONLY=root`, `VIEW=3d`, `SHOTS=<folder>`). Same score for all nine, 10.4 to 12.2 s for a big planting.
- Red before this work, not repaired: `forest-check.mjs` "not yet grown: later", `breach-check.mjs` part `moving`.
- **Since the second session of 2026-12-26 the points of Merging come home in the way of the chosen set**, see the [score note](2026-12-26-forest-bloom-score-styles-session.md#newest-points-come-home-the-way-the-news-went-out-2026-12-26). The sets themselves did not change. They are committed.
- Next: ask which set feels right in real play, above all with 15 trees woken at once. The page also has the score styles now, so ask in the order given in [Resume here](2026-12-26-forest-bloom-score-styles-session.md#resume-here) of the score note.
- Lessons: [playbook v3.71](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#port-looks-2026-12-26).

## Eight more sets from Spark, on the study page (2026-12-26)

Owner: "make more Set of event-feedback for me (5-10), i like Spark, but i still one icon show of in tree head like game right now in it". So **Spark is liked**, plus one icon over the head of the listener as the game does it. Built as sets 6 to 13 in the same page, shown first. 

Same in all eight: light leaves the event, the listener's tile lights, the tree jumps, one icon rises over its head with the game's own move. No sign at the source. The icon is the sign of the event (sprout, lightning, skull, axe, heart), the game shows lightning for all of them.

| Set | The way of the light | Chain |
|---|---|---|
| 6 Spark, icon | the spark of set 2 | 5.9 s |
| 7 Carry | the icon itself runs over and jumps on the head | 5.9 s |
| 8 Trail | the spark drops crumbs that stay: who told whom | 5.9 s |
| 9 Root | a root grows over, the light runs in it (colors of the roots in the score look) | 5.9 s |
| 10 Steps | tile after tile lights up. Only empty tiles jump, a tree that jumps has heard something | 5.0 s |
| 11 Split | one spark leaves, then it splits | 5.9 s |
| 12 Ripple | one ring, each listener answers as it passes | 5.2 s |
| 13 One by one | nearest first, each icon has its own rising note | 6.0 s |

- **The chain changed with the rules, not by choice:** Linden is a hub since `bb91041`, so no birth happens inside a chain. The same board now gives seven waves with five woken at once and no birth. All sets play this new chain. Birth is still there as a single event.
- Files as below, `SPARKS`, `sparkle()` in `event-beats.js`, drawing under "the Spark family" in `events.js`.
- Not judged by Claude: motion and sound, only still pictures.

## Direction from the owner (2026-12-25)

Owner: **"i need a clear feedback, not forest answer more often. it need to be balance, it can does not answer more often, but when a chain start, it need to be clear and hook, and understandable".**

- Goal: a chain that has started is clear, hooks the player and can be understood. The rules stay balanced.
- Not a goal: a higher share of answered events. That was the main measure of the tree sandbox and the other events study. Those results stay as facts, but a set is not better because it answers more.
- No swap of trees follows from this. The set in the game stays.

**Later the same day.** Owner: "current demo game is quite good now", and the unclear action words count as solved by the five sets (no set was picked, none is in the pixel page). Still wanted: the player must understand how Shape D scores.

- **Teaching Shape D: owner chose A, "but we will do it later".** Four tiny boards, one idea each (one tree scores, points come back, multiplier, two trees wake one), last one lets the player move Birch. Not chosen: B preview before planting, C step through a chain.
- **Simpler wording, same score:** in `scoreRun` a value is multiplied by its m wakers and then split by m, which cancels. So: "add my points and what I received, multiply, give the full result to every tree that woke me".
- **Then asked:** is the current set enough for a core game from start to end?

## State on 2026-12-25

- **State:** built and checked by Claude, **not judged by the owner.** The owner's last words on 2026-12-25: **"ok, it enough now. ... We will continue in other session".** That is no pick. Do not read a chosen set into it, and do not know whether they tried the lighter sets.
- **Pending question:** which set, or which mix, for chains; is the speed right; which events still feel unclear.
- **First thing to do:** re-read the playbook, check `git status`, then ask that question. Do not move a set into the pixel page without a yes.
- **Git (stale since 2026-12-25 later):** these files are committed in `4844571`. When written, nothing of this session was committed. The study files are untracked, so they have **no history**. `research/game-product` equals `origin/research/game-product` at `92fcd9c` (checked 2026-12-25).
- **Other work in the same tree, not mine:** another session rebuilt the explainer page for the group set on the same day (its [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-explainer-group-set.md)). Keep its files out of a commit of this work, unless the owner says otherwise.

## What the owner asked, in order

1. "from what i see, the problem is only the place is have clear notify, other event is quite not clear" (with `/animation-basics /motion-canvas`).
2. "using motion canvas as a guild line to making feedback, not making video. Making an html file to show off all to me by choosing button and react, not a video".
3. "I scare that this will causing many event in screen that make player confuse. ... retain this current as set 1, create more 3-5 set for me in same hmtl, remember the constant that when a chain happen, it will not make player overload or confuse".

**Point 3 is the standing rule for any feedback in this game.**

## Events a tree can hear

| Event | Happens when | Heard in today's set by |
|---|---|---|
| planted | a tree is planted | Aspen |
| activate | a tree is woken | Hawthorn, plus the 8 timer trees |
| death | a tree dies | Rowan |
| remove | a dead tree is cleared | Elder |
| birth | a child is born | Cypress |

`choose` is a sixth word for player moves only. `every N` and `always` are the clock, not events.

## What the pixel page shows today (read in code)

Planting is clear: dust, leaf burst, shake, sound. For the others the tree falls, the dead tree sinks under a small axe, or parents lean and a seed flies, but **who heard it is not shown**:

- **The page drops the event name.** A tree that heard a death, a clearing or a birth gets the same lightning as a woken tree.
- **Order inside a chain differs from the engine:** all trees stir first, then dead trees are cleared, children born, trees die.
- **Found while building the chain, not watched on the pixel page itself:** a tree that dies and is cleared in the same year gets its clearing before its death (`sweep()` in [breach.js](../prototypes/keycap-flat/src/breach.js)). The clear is skipped because the tree still stands, and the stump just vanishes at the year's end. Not fixed, the owner was told.

## The five sets

| Set | What you see | Chain | Most signs or lights at once |
|---|---|---|---|
| 1 Loud | big sign pops, flies to the listener, board dims, signs stay | 11.3 s | 15 |
| 2 Spark | one light runs along the ground to each listener | 6.0 s | 7 |
| 3 Floor | tiles light, one small sign at the source, nothing flies | 5.7 s | 2 |
| 4 Bubble | the listener shows a bubble; four or more share one with a count | 4.3 s | 3 |
| 5 Track | no signs over the board; a strip lists the steps, click one to replay | 4.3 s | 1 |

Plus **Like the game now**, a rebuild of the pixel page's look for comparison. It is not the real page.

Rules of sets 2 to 5: one wave at a time; the same news at once is one gesture; old marks leave when new news starts; the whole chain within 6 s; a death nobody hears shows only the death; **no score numbers** (on purpose, scoring has its own looks).

**Claude's pick, told to the owner:** set 4, because the news sits on the tree that heard it and six trees become one "×6". Set 3 is calmer but the colours must be remembered. Set 2 is weakest against the rule, since six lights leave at once.

Set 1 alone takes 1.3 to 2.0 s per event, cause included (Claude had guessed 0.75 s before building). Only the birth (+42) and the woken case (+20) show points in the single events.

## The chain

One Birch is planted on a board **placed by hand to force it** (`CHAIN` in `event-scenes.js`). The events are the simulator's: seven waves, all five events, six trees woken at once, a Fig kill, a birth, two stumps cleared, and a last death nobody hears. How often real play makes a chain like this is **not measured**, and it is likely rare (see the [tree screen](../.cursor/plans/design/2026-12-25-forest-bloom-tree-ideas-screen.md)).

## Controls

Events `1` to `5`, all five in a row `6` (a tour, not a chain), chain `C`, set `←` `→`, look of the game now `N`, again `R`. Switches: half speed, dim the rest (set 1 only), sound, words, nobody listens.

## Files, all new and untracked

| File | What |
|---|---|
| `prototypes/keycap-flat/src/event-beats.js` | when each part happens: the sets, the chain timing, `peak()`. Pure |
| `prototypes/keycap-flat/src/event-scenes.js` | the two boards, who hears what from the simulator, `chainDemo()` |
| `prototypes/keycap-flat/src/events.js`, `events-page.html` | drawing and page |
| `prototypes/keycap-flat/events-check.mjs` | 18 pure tests |
| `prototypes/keycap-flat/events-page-check.mjs` | hidden Chrome: every event and the chain in every set; `SHOTS=<folder>` writes pictures |
| `.cursor/plans/design/2026-12-25-forest-bloom-event-feedback.md` | design and measured numbers |

## How to run

From the repo root, always under the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first):

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File prototypes/keycap-flat/capped.ps1 -percent 35 -script --test -arg1 events-check.mjs -log "<absolute log>"
powershell -NoProfile -ExecutionPolicy Bypass -File prototypes/keycap-flat/capped.ps1 -percent 35 -script build.mjs -arg1 "src/events.js src/events-page.html ../../docs/explorations/forest-bloom-word-game/event-feedback.html" -log "<absolute log>"
powershell -NoProfile -ExecutionPolicy Bypass -File prototypes/keycap-flat/capped.ps1 -percent 35 -script events-page-check.mjs -log "<absolute log>"
```

Last results: 18 of 18, every set plays every event and the chain with no page errors. Set 1 and the look of the game now were compared with the page the owner had seen: the same pixels, 40 pictures for each of five events in both looks. That comparison used a throwaway script in the session's temporary folder, which is not kept.

## Not checked

Sound. The feel of real motion (one set-1 run on the real clock, stills otherwise). Whether a player can follow a chain. A phone-size window. No player has seen any of it, so it is no evidence for gate P7.

One browser run on 2026-12-25 touched 71% of one logical processor for one second, just over the owner's line. It was told. Later runs used a cap of 35 to 40.

## Also done in this session, and where it is saved

| Work | Saved in |
|---|---|
| "Not pushed" lines were stale: the work was pushed. Fixed in the page note, `CLAUDE.md`, `AGENTS.md` | [page note](2026-12-25-forest-bloom-page-explains-losses-session.md) |
| Screen of the 29 older tree ideas, probe for a fifth chain step | [screen](../.cursor/plans/design/2026-12-25-forest-bloom-tree-ideas-screen.md) |
| Tree sandbox, 8,552 games, one set passes, set unchanged | [report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#tree-sandbox-which-new-trees-answer-a-planting), [tree note](2026-12-25-forest-bloom-tree-groups-session.md#resume-here-last-session-of-2026-12-25) |
| **Research** section in the explainer (51 tests, not judged) | [explainer](../docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html), [tree note](2026-12-25-forest-bloom-tree-groups-session.md#resume-here-last-session-of-2026-12-25) |

**Open from the tree work, asked and not answered:** play the winning trees on the pixel page (the page plays today's set, so the two new trees must be put in), or first test the calm mix without the breeder on new seeds (about 3 minutes of games).

Playbook lessons from all of this: v3.64.
