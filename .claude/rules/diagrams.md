---
core: true
---
# Rule: Diagrams

**Scope:** Universal — no project config needed.

---

## Diagram first

Plans and docs show flows, call sequences, layer structure, class relationships, state machines and before/after changes as Mermaid diagrams. Priority for content:

1. **Mermaid diagram** for anything spatial, sequential or relational.
2. **Table** for mappings, such as files to changes or fields to sources.
3. **Bullet list** for plain enumeration.
4. **Prose** only for nuance the others cannot carry: intent, risk, edge cases.

Required:

- A plan that changes a data pipeline or call flow has a **current** flow diagram, including what is wrong, and a **target** flow diagram. A plan that changes class structure adds a class-changes diagram.
- A doc that describes a flow has a flow diagram; one that describes assembly or layer structure has an assembly diagram; a before/after change has both current and target.

| Content | Diagram type |
|---|---|
| Call or data flow | `flowchart TD` or `flowchart LR` |
| Sequence of method calls | `sequenceDiagram` |
| Class fields and relationships | `classDiagram` |
| State transitions | `stateDiagram-v2` |
| Assembly or layer structure | `flowchart TD` with a `subgraph` per layer |

## Mermaid labels

Labels must not contain these, even when quoted. The Cursor and VS Code parser is stricter than GitHub's and fails silently.

| Character | Breaks because | Instead of | Use |
|---|---|---|---|
| `()` | tokenized as a call | `ChangeState(DIE)` | `ChangeState DIE` |
| `->` | arrow syntax | `A -> B` | `A calls B` |
| `=>` | thick-arrow syntax | `A => B` | `A then B` |
| `==` | thick-arrow syntax | `stamina == 0` | `stamina zero` |
| `<>` | generics or HTML | `List<int>` | `List of int` |
| `#` | entity syntax | `Issue #42` | `Issue number 42` |

- Participant IDs have no spaces unless quoted: `participant "Fish FSM" as FSM`.
- `stateDiagram-v2` transitions put a space on both sides of the colon: `A --> B : label`.
- Keep labels short.
