# Forest_Bloom · Explainer page shows today's set

Status: **approved by the owner on 2026-12-25** ("A"). [Plan](../implement/2026-12-25-forest-bloom-explainer-group-set.md).

## Intent

[ForestBloom-Word-Game-Explainer.html](../../../docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html) was last built on 2026-12-17. Owner: "update new content of word, tree, new tree in html file for me, there is a long time we not update it".

## Goal

Every statement on the page holds for today's group set (`presetSet: 'groups'`, `scoring: 'd'`, `snagRot: 2`).

```mermaid
flowchart LR
  subgraph today
    V[vocab.js] --> P1[word list]
    R[old 11 trees] --> P2[tree list]
    H[typed numbers and old rules] --> P3[text and animations]
  end
  subgraph after
    V2[vocab.js] --> Q1[word list, 3 words marked unused]
    G[GROUP_PRESETS] --> Q2[14 trees in 4 groups]
    S[simulator run at page load] --> Q3[example numbers and animations]
    T[rewritten text] --> Q4[rules]
  end
```

## Approaches

| | Way | Trade-off |
|---|---|---|
| **A, picked** | Whole page on today's set: trees, words, rule text, animations redrawn, new one for `one per group` | Most work, page agrees with itself |
| B | Words and trees only | Fast, page contradicts itself: new trees beside old death and breeding rules |
| C | A, but old animations deleted | Less work, page loses its motion |

## Decisions

- Example numbers come from the simulator when the page loads, not typed by hand. A test holds each example board.
- One year is one turn, as the pixel page says it.
- Words no tree or world rule of today's set uses (`modify`, `timer`, `tags`) stay, marked as older sets.
- Old bot tables are replaced by numbers measured on today's set, or dropped.
- The 8 candidate trees of the [sandbox](2026-12-25-forest-bloom-tree-sandbox.md) are not in the set, so not on the page. One line under open questions.

## Not goals

Simulator changes, the pixel page, the combo lab, commit.

## Constraints

- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): every node run through `prototypes/keycap-flat/capped.ps1`, one at a time, none while another session's run is going.
- Another session is running the sandbox: its files (`experiments/tree-groups/`, memory notes, `CLAUDE.md`) are not touched.
- No subagents.

## What it cannot show

Whether the owner or a player understands the page. Only their reading shows that.
