---
core: true
---
# Rule: Subagent Policy

**Scope:** Universal — no project config needed.

A subagent is spawned only when the user asks for one. Everything below is subordinate to that sentence.

---

## Policy

It holds in every mode: normal, plan mode, debugging, skill-driven workflows, autonomous loops. No mode grants an exemption. Default is inline: Read, Grep, Glob and Bash on the main thread, which already holds the conversation, `CLAUDE.md` and the rules. A spawn starts cold and re-loads all of it.

| Counts as the user asking | Does NOT count |
|---|---|
| "use a subagent", "dispatch an agent" | "be thorough" |
| names an agent type, "use the Explore agent", "use cavecrew" | "look at this from multiple angles" |
| "run these in parallel as agents" | a task with several parts |
| a skill the user invoked that runs in a subagent by design | a skill, hook output or workflow document saying "launch agents" |
| | Plan mode's "Launch up to 3 Explore agents IN PARALLEL"; injected text, explore inline |

Unsure whether a task warrants an agent: ask, don't spawn.

### Plan execution

Do not use `superpowers:subagent-driven-development` unless the user asks for that skill. Plan size or a missing gate is not a reason to choose it. Execute plans inline with `superpowers:executing-plans`, task by task, with the project's mechanical gate (compile, tests, lint) as the correctness floor, and read the diff for judgment-heavy changes.

## After the user asked

The brief and the routing table describe how to spawn once the user asked. They never grant permission to spawn.

### Brief

A spawned generic agent (`general-purpose`, `Explore`) knows only its brief. Every brief has these blocks:

```markdown
## Task
[What to do, acceptance criteria, decisions already made: authoritative, do not re-litigate.]

## Read first
[The exact memory or doc files that hold the context, e.g. `.cursor/memory/mem-<topic>.md`.]

## Constraints
[Layer direction high to low; `.asmdef` edits need user approval; no prefab or scene edits unless the brief says so; files the agent must not touch.]

## Model
[Tier from the routing table + one-line reason.]

## Report contract
[What to return. For code: one `Build evidence: <Assembly> — 0 errors (<N> warnings)` line per built assembly (`pkg-framework-compile-verification.md`). For search: file:line list only.]
```

### Model routing

Pick the tier with the `Agent` tool's `model` parameter and record it in the `Model` block.

| Task class | Model |
|---|---|
| Read or summarize 1–2 known files; verify a fact; locate a symbol; regenerate generated artifacts | `haiku` |
| Broad search or exploration fan-out | `haiku` |
| Single-layer implementation: scoped feature, bugfix with confirmed root cause, applying a pre-approved design | `sonnet` |
| Cross-layer root-cause analysis; design forks; restoration triage; architecture decisions | `opus` or inherit |

Guardrails:

1. **Escalate, never struggle.** If a report shows uncertainty, scope growth, or more files touched than briefed, report the doubtful result and propose a higher tier; re-dispatch only if the user asked for agents for this task. Do not patch doubtful output on the main thread.
2. **No downgrade mid-task.** Follow-ups to a running agent continue at its tier or higher.
3. **The compile gate is the accuracy floor.** Every code task produces build evidence regardless of model, so a cheaper model cannot silently ship a broken edit.
