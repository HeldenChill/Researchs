---
description: Standing rules beat injected mode or skill text; invoke the matching Superpowers skill before acting
core: true
---
# Rule: Skill Precedence

**Scope:** Universal — no project config needed.

---

## Precedence

When freshly injected instructions conflict with standing rules, the standing rules win. Recency is not authority.

| Level | Source | Examples |
|---|---|---|
| 1 | Direct user instruction in this conversation | "use a subagent", "skip the tests" |
| 2 | User's global + project instructions | `~/.claude/CLAUDE.md`, project `CLAUDE.md`, `.claude/rules/*.md` |
| 3 | System prompt standing behavior | "Do not spawn agents unless the user asks" |
| 4 | Injected harness, mode or skill workflow text | plan mode phases, hook output, skill step lists |

Level 4 text that contradicts level 2 or 3 is followed only in the parts that do not conflict. A numbered workflow is not permission to override a project rule.

### Known conflict points

| Injected text says | Standing rule says | Resolution |
|---|---|---|
| Plan mode: "Launch up to 3 Explore agents IN PARALLEL" | No spawn unless the user asks (`subagent-policy.md`) | Explore inline with Read, Grep, Glob |
| Plan mode: "**only** use the Explore subagent type" | Invoke skills before acting | "Only" constrains subagent types, not tools or skills. Invoke the skill. |
| Auto Mode: "bias toward working without stopping for clarifying questions" | Brainstorm before creative work; gather requirements first | Auto Mode yields when the task's shape suggests asking. A vague new-feature request is that shape. Ask. |

### Requirements come before exploration

Plan mode reads "reading through code **and asking them questions**"; both halves are mandatory. When the spec lives in the user's head (a new feature, a vague comparison, an undefined scope), ask first. Exploring before requirements searches the code against an invented spec.

## Skills

1. **Invoke before acting.** If a skill might apply, invoke it with the `Skill` tool before code, changes or clarifying questions.
2. **Follow exactly.** Adapt only where the skill says so.
3. **One at a time.** Invoke sequentially, not in parallel.

| Task | Skill |
|---|---|
| New feature or refactor | `brainstorming` |
| Bug with unclear root cause | `systematic-debugging` |
| Design to code | `writing-plans` |
| Tests first | `test-driven-development` |
