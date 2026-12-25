# Forest_Bloom: five events, five clear looks

Status: approach approved by the owner and [the page built](../../../docs/explorations/forest-bloom-word-game/event-feedback.html) on 2026-12-25. **The owner has not judged it yet.** The page is a study. The pixel page stays as it is until then.

As built: the sign takes about 0.6 to 0.7 s from its pop to its landing, and a whole event runs 1.3 to 2.0 s from the press, its cause included. A listener stays in the dark until the sign reaches it. Checked in a hidden Chrome (every button, no page errors) and by eye on stills. Sound and the feel in motion were not checked by anyone.

## Why

Owner: "only the place is have clear notify, other event is quite not clear". Planting has dust, leaf burst, shake and sound. The other events the trees can hear do not.

Owner on the form: "using motion canvas as a guild line to making feedback, not making video. Making an html file to show off all to me by choosing button and react".

## What is wrong today

Read in the pixel page's code (`prototypes/keycap-flat/src/breach.js`), not watched by a player.

```mermaid
flowchart LR
  A[A thing happens] --> B[Every tree that acts lights first]
  B --> C[Same lightning for death, clear and birth]
  C --> D[Then the death or birth is shown]
```

- The page drops the event name, so a tree that heard a birth looks woken.
- Nothing shows where the news came from.
- A listener can light up before its cause is on screen.

## Target

One rule for all five events: **cause, then shout, then travel, then react.**

```mermaid
flowchart LR
  C[Cause is seen] --> S[Shout: the event's sign at the source]
  S --> T[Travel: the sign flies to each listener]
  T --> R[React: the listener squashes and keeps the sign]
  S -->|nobody listens| F[The sign fades]
```

| Event | Sign (the same as on the card) | Colour | Cause shown | Listener in the study |
|---|---|---|---|---|
| planted | sprout | green | the card lands | Aspen |
| woken | lightning | cyan | Walnut acts | Oak and Hawthorn |
| death | skull | white | an old tree crumbles | Rowan |
| cleared | axe | amber | a stump sinks | Elder |
| birth | heart | pink | parents lean, a seed flies | Cypress |

The listener keeps the sign over its head until the next press, so a missed look can still be read.

## Approaches

| | What | Trade |
|---|---|---|
| **A (picked)** | Standalone study page with a button for each event, then port what the owner likes | Each event can be judged alone. The effects are drawn twice if ported badly |
| B | Change the pixel page directly | Playable sooner, but a birth is hard to trigger just to judge it |
| C | Study only | The game stays unclear |

## Motion Canvas as the guide, not the player

- Beats are composed with Motion Canvas's names: `chain`, `all`, `stagger` (its `sequence`), `wait`.
- Timing and easing follow the 12 principles: anticipation, squash and stretch, arcs, staging (the rest of the board dims).
- No Motion Canvas player, no video, no scrubber. A button press plays the reaction once, as in a game.
- The beats are a list with start times, drawn from time alone, the same shape the pixel page uses (`effect(now, length, draw)`). That keeps a later port small.

## The page

`docs/explorations/forest-bloom-word-game/event-feedback.html`, offline, built from `prototypes/keycap-flat`.

- One 6×6 board for all events, with the pixel page's own trees and ground.
- Buttons: the five events and "all five in a row" (a tour, not a real chain). Keys 1 to 6.
- Switches: **New / Like the game now**, dim the rest, names, half speed, sound, nobody listens.
- "Like the game now" is a rebuild of the current look for comparison, not the pixel page itself.

## True to the rules

The listeners in every scene are asked from the simulator by a test. If the board layout or a rule changes, the test fails.

## Not in this study

- No rule, balance or set change.
- No edit to the pixel page or its sources.
- What a listener does after hearing (clear, wake) is not played, because that is the next event. A listener that only scores shows its number.

## Round 2: lighter sets (asked by the owner, 2026-12-25)

Owner: "I scare that this will causing many event in screen that make player confuse ... retain this current as set 1, create more 3-5 set for me in same hmtl, remember the constant that when a chain happen, it will not make player overload or confuse".

The sets are the approaches: the owner picks by trying them, on the same board, side by side.

| Set | Idea | Where the eye goes |
|---|---|---|
| 1 Loud | As built: big sign, flight, dim, signs stay | Everywhere |
| 2 Spark | One light runs along the ground from the cause to who heard | Follow the light |
| 3 Floor | The ground lights up. One small sign at the start, nothing flies | The lit tiles |
| 4 Bubble | Only the listener speaks. Four or more at once share one bubble with a count | Who has a bubble |
| 5 Track | Quiet board. One strip lists the chain in order. A step can be replayed | One strip |

Rules every light set keeps in a chain (set 1 does not):

```mermaid
flowchart LR
  A[One wave at a time] --> B[Same news at once is one gesture]
  B --> C[Old marks leave when new news starts]
  C --> D[Whole chain within 6 seconds]
  D --> E[A death nobody hears shows only the death]
```

- No numbers in sets 2 to 5. Scoring has its own looks in the game.
- The page gets a **Chain** button with a real chain from the simulator: one planting, seven waves, all five events, six trees woken at once.
- For each set the page shows the chain's length and the most signs and lights at once, both computed from the beats, so the sets can be compared by more than taste.

Built 2026-12-25, not judged by the owner. Measured by the page itself:

| Set | Chain | Most signs or lights at once |
|---|---|---|
| 1 Loud | 11.3 s | 15 |
| 2 Spark | 6.0 s | 7 (six lights leave together) |
| 3 Floor | 5.7 s | 2 |
| 4 Bubble | 4.3 s | 3 |
| 5 Track | 4.3 s | 1 (the strip) |

Checked: set 1 and the look of the game now are pixel for pixel what they were before the sets (40 pictures for each of the five events). Not checked: sound, the feel of real motion, and whether a player follows a chain.

## Checks

- `events-check.mjs`: listeners against the simulator, order of beats, total length.
- `events-page-check.mjs`: hidden Chrome, every button, no page errors, screenshots.
- One Node process at a time under [the CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).
