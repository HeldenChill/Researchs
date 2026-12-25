# Forest_Bloom · The pixel page says why years were lost · 2026-12-25

**Resume here for the pixel page.** Follows the [tree groups note](2026-12-25-forest-bloom-tree-groups-session.md), which still holds the words and rules. Branch `research/game-product`, from `c2cb149`: the page is commit `02235a8`, the notes are the commit after it, later additions `92fcd9c`. **Pushed** to origin (checked 2026-12-25), not on `main`. The simulator was not touched.

## Resume here

**New session: start here.** Re-read the [playbook](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md) before doing anything (owner's rule). Lessons of this session are its v3.62 and v3.63.

**State on 2026-12-25**
- The five fixes are built, were seen working in the owner's Chrome and are committed (owner: "yes"). `research/game-product` is **pushed**: origin and local both at `92fcd9c` (checked 2026-12-25). `main` is at `c2cb149` and has none of this.
- What was added after those commits, in this note, the playbook (v3.63), `CLAUDE.md` and `AGENTS.md`, is committed as `92fcd9c`. Check `git status` first.
- The owner has said nothing about the fixed page. The [four questions](2026-12-25-forest-bloom-tree-groups-session.md#pixel-page-plays-the-group-set) are still theirs: a "yes" or "ok" for a piece of work does not answer them.

**Then ask the owner what comes next.** Choices, in the order I would take them:
1. The owner plays [breach-trees.html](../docs/explorations/forest-bloom-word-game/breach-trees.html) and answers the four questions.
2. Measure how often the "Later children" words are wrong, or say their condition in the words ([known limit](#known-limit-and-flaw)).
3. The strip blink, the card with the new lines in a low window, the 3D views.
4. Carried over: see [Open](#open).

## What was asked

| Owner's words | Result |
|---|---|
| "recall newest memory" | Tree groups session recalled. Its branch status was out of date |
| "yes, fix the branch status, then continue with your pick. Remember to re-read playbook before doing anything" | Status fixed in the note, `CLAUDE.md` and `AGENTS.md`. Playbook v3.61 read in full. Page played, four questions answered from that look |
| "yes, make those five pixel page fixes, keep the rules. Check Chrome now" | The five fixes below |
| "update memory with this all session's content. Update playbook to absord all experience we gain in this session too" | This note, [playbook v3.62](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#page-says-why-2026-12-25) |
| "yes", to committing all of it without pushing | Two commits on `research/game-product` |
| "ok, all the report is be save right?" | Checked against the files. Some findings were only in chat, added |
| "update memory with this all session's content. Update playbook to absord all experience we gain in this session too. We will continue in other new session" | This handoff, [playbook v3.63](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#said-is-not-saved-2026-12-25) |

About the branch: the note said `feat/forestbloom-tree-groups` was not merged. `main` was already at `c2cb149`. I first called that local branch "gone"; the reflog showed this clone never had it.

## What the play-through found

Before the fixes. **This was Claude's look, not a player's, so it is not P7 evidence.** The extension was not connected then, so one hidden Chrome was held open and driven one move at a time. The worst case was then replayed in the simulator.

| Question | Answer then |
|---|---|
| See why points came, who took years, what died? | Points were clear. Years taken were weak: vines showed for 0.72 s, after the big total. What died was clear, why was not |
| Does the breeding price feel right? | Could not be judged from the screen: the children were shown, the price was not. Very uneven: the first birth costs no whole year for 5 of 14 kinds, while a popular parent can die of it |
| Place side by side for a certain child? | Not really possible: aiming a card showed no child. The heart appears only when both are grown, 2 to 6 years later |
| A very rich cell when trying? | Yes, with free choice of trees: an Oak and one free Alder a year around it gave soil 4 by year 4, 16 by year 8 (score × 4), 41 by year 16 (× 10). Left alone, the best cell reached 8. Engine run, not with drawn cards. Alder feeds soil only under trees |

**Worst case:** a Cypress showed 7 more years to live. One move and one year later it was dead, at 6 of 12. It lost 4.8 years to four births and 2 to the Fig. The engine records this as old age, and the screen said only "1 tree died".

Also seen: the Fig's "This one loses 2 years" read as the Fig losing them, and the host's life strip is drawn across the Fig's crown. Load was 8% of one logical processor at rest and 27 to 46% during a replay.

On the first look, before any click, the card symbols and "Next is Free" meant nothing. The aim preview showed no total.

Choices offered to the owner: **A**, fix the page and keep the rules; B, change the price rule; C, leave it and go to the older tree ideas. The owner took A.

## The five fixes

```mermaid
flowchart TD
  subgraph Before
    A[Births and Fig take years] --> B[Age reaches what is left]
    B --> C[Screen says 1 tree died]
  end
  subgraph After
    D[Every payment kept with its cause] --> E[Age reaches what is left]
    E --> F[Screen says died early and what took the years]
  end
```

| Fix | The page now |
|---|---|
| Who strangled whom, why a tree died | Colored lines after every move. A tree that lost years and died young "died early", never "of old age". A dead tree's card says what took its years |
| Birth price in words | Under the two children or on the sign, and "Lost so far" on each tree that paid |
| Lost years visible longer | They stay on living trees' life strips, in the color of the cause, until the next move. Undo and New game clear them |
| The Fig sentence | "Takes 2 years from the Cypress", or "from each of N trees" |
| While aiming a card | A faint heart on each neighbor it could later breed with, and "Later children with the Elder, first in 6 years. Each birth costs it 1 year." |

**Words of the lines** ([news.js](../prototypes/keycap-flat/src/news.js), new): at most three early deaths are named, then "N more trees died early". A tree that reached its full life died of old age, whatever it lost on the way. Strangling and waking are told by the one who did it. Parents of one name and price are counted ("2 Lindens 0.8 each"). On a phone three lines at most, hidden while a card is open.

**Code:** [forest.js](../prototypes/keycap-flat/src/forest.js) keeps the years lost by cause on cells and dead trees (`addLost`), and has `birthPrice` and `laterMates`. No rule reads them back into play. [breach.js](../prototypes/keycap-flat/src/breach.js) shows the lines and keeps the marks (`keep`, `forget`, `showNews`). [life.js](../prototypes/keycap-flat/src/life.js) draws years already gone. `breach-page.html` has `#news`, `#later` and `#lost`.

## A bug made and found

With animation on, the new lines never appeared and "Best move" stayed 0. The telling already used `busy.from` for fading trees and overwrote my `from`, the board before the move. Now `busy.move = {result, before}`. The Node check passed on the same data, and the page parts with reduced motion could not see it. Found by eye in Chrome, confirmed with an unminified copy with one log line, motion on. The browser check now tells one move to its end with motion.

## Checks

| Check, from `prototypes/keycap-flat` | Result | CPU, share of one logical processor |
|---|---|---|
| `forest-check.mjs` | OK. 120 random turns and 10 whole games equal the simulator | Paces itself, average 50% |
| `breach-check.mjs` | 11 parts OK, runs `tally-check` too | **Uncapped, over budget** |
| `life-check.mjs` | OK | Highest 62% |
| `cards-check.mjs` | 12 parts OK | 6 of 104 seconds at 70% or more, highest 83% |
| `view-check.mjs` | 6 parts OK, `flat` skipped | Highest 69% |

Expected values changed on purpose: the Fig sentence; death lines may also say "lost years"; "nothing stays behind" became "what was taken stays until the next move"; the shrink count of cell 14 went from 2 to 3. A probe showed the third shrink is the year of age, one segment, when the strip comes back.

**Not run or not seen**
- 3D and 3D flat views were not run after these changes.
- `words-check`, `hand-check` and the grove check were not run. Their code did not change.
- The card in a low window with the new "Lost so far" and "Later children" lines was not checked.
- The "2 Lindens" wording came after the browser checks. The rules check covers it and it was seen in Chrome.
- Phone size and the score list look were not looked at by eye. Sound was not tried.
- No player.

## Known limit and flaw

**The "Later children" words are a forecast, stated as fact.** `laterMates` looks at age, breeding age, cooldown and the price of one birth, as if nothing else happens until then. Births, strangling or waking that take years from either tree meanwhile can make it wrong, and only one partner is taken per birth. `forest-check.mjs` compares it with real years only for Oak, Birch, Yew, Alder, Maple and Sequoia, which take no years. **How often it is wrong on a real board is not measured.** Found while writing this handoff.

**Known flaw, not fixed, found later the same day** by the [event feedback study](2026-12-25-forest-bloom-event-feedback-session.md): `cuesOf()` tells clearings before deaths (`sweep()` in `breach.js`). A tree that dies and is cleared in the same year gets its clearing while it still stands, so the clear is skipped and the stump vanishes at the year's end with no cause shown. Read in code and reproduced in the study's rebuild, **not watched on this page**. The page also shows no event name: a tree that heard a death, a clearing or a birth looks woken.

**Known flaw, not fixed:** the life strip blinks off for about half a second between the end of the losses and the kept strip (probe frames 573 to 603, 16 ms each). When more is told after the losses it may be longer.

## Running things on this PC

- **Browser checks only under a cap** ([CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first)): `powershell -NoProfile -ExecutionPolicy Bypass -File prototypes\keycap-flat\capped.ps1 -script life-check.mjs -log <file>`. Default 45%.
- A rules check run through a pipe hung (0.8 s of processor time after 4 minutes), cause unknown. With output to a file it ends in 2 seconds.
- To see the page in the owner's Chrome: `python -I -m http.server 8790 --bind 127.0.0.1 --directory docs/explorations/forest-bloom-word-game`, open it in the extension, then close the tab and stop the server by its task id.
- Build, from `prototypes/keycap-flat`: `node build.mjs src/breach.js src/breach-page.html ../../docs/explorations/forest-bloom-word-game/breach-trees.html`.
- The source files have CRLF line ends. Scripted edits must keep them.
- Before committing the built page, compare it with a fresh build, ignoring line ends: `capped.ps1 -script "build.mjs src/breach.js src/breach-page.html <tmp>/fresh.html" -log <file>`. It was equal at `02235a8`.
- The throwaway scripts (move-by-move driver, debug copy) stayed in the session's temporary folder and are not kept. The method is in the playbook.

**The CPU rule was broken once.** The first browser check and a short debug run had no cap: median 61% of one logical processor, 43 of 114 samples at 70% or more, one read 258%. That sampler added up processes and reads high (a capped run read 93% on it), but the runs were over the budget. The owner was told.

## Files

On `research/game-product`, pushed:
- Page, commit `02235a8`: `breach-trees.html`; in `prototypes/keycap-flat/`: `src/breach.js`, `src/breach-page.html`, `src/forest.js`, `src/life.js`, `src/news.js` (new), `capped.ps1` (new), `breach-check.mjs`, `forest-check.mjs`, `life-check.mjs`.
- Notes, the commit after it: `CLAUDE.md`, `AGENTS.md`, this note, the tree groups note, the playbook.

## Open

- Merge to `main`, not asked.
- The "Later children" forecast, see [above](#known-limit-and-flaw).
- The four questions.
- Card symbols and "Next is Free" were not understood on a first look (Claude's own, not a player's).
- The host's life strip across the Fig's crown, the strip blink, the card with the new lines in a low window, the 3D views.
- The clear-before-death order and the missing event names, see [above](#known-limit-and-flaw). The [event feedback study](2026-12-25-forest-bloom-event-feedback-session.md) waits for the owner's pick before any of it goes into this page.
- Carried over: the 10% price for players who never plant bred seeds (farmer × 0.55). The 29 older tree ideas were [screened](../.cursor/plans/design/2026-12-25-forest-bloom-tree-ideas-screen.md) later the same day, and a longer chain was judged not worth a tree.
