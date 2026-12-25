# Forest_Bloom · Words on the cards, eight card styles · 2026-12-25

**Resume here for cards and their information.** Owner asked: first fix how card information appears, with a word system like the Game Product page, then 5 to 10 card styles made of the current card plus that word system, fitting the current pixel look.

## Resume here

- **State:** the word system, window 1 and the five card styles are in the game page. Built, checked, and the owner's last word on 2026-12-25 is **"ok, it good"**, said after the short opening. Nothing committed when written, ask git.
- **First thing to do:** ask about a full run ([core run](2026-12-25-forest-bloom-core-run-session.md)): it has not been played as far as we know. Do not add trees before that.
- **Open, not urgent:** when each style is won (Claude's order), what a phone shows instead of window 1, the side panel still has the old look.
- **Chosen for later by the owner:** four tiny boards that teach how scoring works ([direction](2026-12-25-forest-bloom-event-feedback-session.md#direction-from-the-owner-2026-12-25-newest)).
- Lessons: [playbook v3.66](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#core-run-cards-2026-12-25). [Design](../.cursor/plans/design/2026-12-25-forest-bloom-card-words-and-styles.md).

| Owner's words, in order | What came of it |
|---|---|
| "we need to fix card information and appear first, with word system like in" the Game Product page, then "5-10 card style variant" | Word system, eight styles |
| "1 adn 6 is good for window infor now, but need more stylize like balatro. Card from style 1 still the best, but need more color hightlight to shoiw info of it tree type of that card" | Second round: five cards, windows 1 and 6 redone |
| "i like all 5 card style (we can give it as a reward for player + Window 1 with more juicy anmation (open to show icon in info popup)" | Styles are won in runs, window 1 in the game |
| "animation now too long for an info popup. Feedback is good, but please do not move icon from card to info popup like that, it weird" | Opening from 1.2 to 0.4 seconds, signs pop in place |
| "ok, it good" | Kept |

## Word system, in the pixel page

[breach-trees.html](../docs/explorations/forest-bloom-word-game/breach-trees.html): every known word of a rule sentence is underlined. Only what a tree does and its group have a color, the same as their signs. Point, tap or Tab: the meaning stands beside the panel, so the sentence stays readable. **Words** button = list of 30 words. Same words in the shop.

- The rule above a card now stays 220 ms after the pointer leaves, so the pointer can move up into it.
- "Show example" is now "Example", to make room for the Words button.
- Waking for a price (Walnut) is its own word with its own purple, like its sign.
- Meanings were read against the simulator: only trees with a clock or "when woken" can be woken; a dead tree that rots away does not count as cleared.

## Eight styles, own page

[card-styles.html](../docs/explorations/forest-bloom-word-game/card-styles.html): 1 Now, 2 Side notes, 3 Sign sentence, 4 Unfold, 5 Turn over, 6 Map card, 7 Specimen, 8 Plant labels. Keys 1 to 8, arrows, R = again, Slow, Other trees (20 cards, all 14 kinds and four children). Claude's pick, told to the owner: 3.

## Second round, same page (opens first, "First eight" goes back)

- **Card:** style 1 with the color of its group (read "tree type" as the four groups, because rules name them) and a small tree badge in that color. Frame = whole card colored, Banner = roof and name plate, Spine = stripe at the left edge that stays visible in a fan, Full color = everything, name in white. Today is there to compare.
- **Window 1** (board, signs, sentence) and **window 6** (larger board, sentence): light rim, heavy foot, big moving name, white plate, numbers in the color of what they count, badge with the group. They pop up with overshoot. Key W switches.
- Group colors are stronger now, everywhere: broadleaf green, conifer teal, flowering pink, pioneer steel blue.
- The picker stands at the left so that a window has as much height as in the game. On a phone the window covers the buttons of the study page.

## In the game: window 1 and card styles as rewards

- **Window 1** opens over the card under the pointer. It pops, and the signs pop up in their own places almost together, with a few sparks, one soft tick and a flash on the words that say the same. All done in 0.4 seconds, the sentence can be read from the start. Then each sign lights up while the small board shows its part. Reduced motion shows everything at once.
- A picked card and a tree on the board still use the side panel. A phone has no pointer, so window 1 does not open there.
- **Card styles** are won in runs, once each, and kept in the browser (`localStorage`, key `forest-bloom-card-styles`): Plain from the start, Frame for the target of round 1, Banner round 2, Spine round 3, Full color for a won run. Set in `PRIZE` in `src/run.js`. The shop and the end panel show the prize with "Use it". The "Card styles" button or the face-down pile opens all five.
- The three ways to show a bred card work with Plain only. The choice moved into the card styles box.

## Files

| File in `prototypes/keycap-flat` | What |
|---|---|
| `src/glossary.js` | words, meanings, `marked` sentence, `facts` (short parts of a rule), tip, list |
| `src/card-styles.js` | fronts and openings of the eight styles |
| `src/card-study.js`, `src/cards-page.html` | the study page |
| `src/window.js`, `src/window.css` | window 1 and its opening, shared by the game and the study page |
| `glossary-check.mjs` | all 196 cards told in known words, no browser |
| `words-page-check.mjs`, `card-styles-check.mjs` | browser checks, only through `capped.ps1`. The second takes `VIEW`, `ONLY`, `MOTION=1` |

`src/faces.js` only exports its helpers now, the card is drawn as before. In `cards-check.mjs` waits are longer, because the rule stays a moment on purpose, and it looks at `#info` for the rule. `run-page-check.mjs` has a part `styles` for the rewards. `hand 1366` there has failed since before this work.

## Traps

- **`window.css` is shared.** `build.mjs` puts it where a page says `/*WINDOW*/`. A rule the window needs belongs there, not in one page. Rebuild both pages after a change.
- **Browser checks at cap 25** (`capped.ps1 -percent 25`): at 30 one second reached 72%. Pages load slowly then, so the load limit in the checks is 20 seconds.
- **To see motion:** pause every animation and set its time, then take a picture. Delete old pictures first.
- **Not run after the last changes:** `breach-check`, `life-check`, `view-check`, and a run in the 3D view. `hand 1366` was not rerun.
