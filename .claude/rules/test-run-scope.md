---
core: true
description: Run the narrowest tests that cover a change; full AutoTest only for big features or when the user asks
---
# Rule: Test Run Scope

**Scope:** Universal — no project config needed.

---

## Policy

Run the narrowest tests that prove the change. The full Play-mode AutoTest run (every suite) is reserved for two cases only:

1. **Big feature:** the change spans several systems, touches shared gameplay flow (level load, win rules, input, save data), or is the final gate of a multi-task plan before merge.
2. **User asks:** the user says "run full autotest" or similar in this conversation.

Everything else gets a scoped run.

| Change | Run |
|---|---|
| One class, pure logic | its EditMode test fixture (name filter) |
| Several classes in one feature | EditMode filter for that feature's fixtures |
| Touches one gameplay area (tutorial, one level type, one booster) | that area's single AutoTest suite |
| Visual or timing tweak | targeted probe or screenshot, no suite |
| Big feature or user request | full EditMode + all AutoTest suites |

- A plan step that says "full suite" is a ceiling, not a floor: scope it down unless one of the two cases above applies.
- A scoped run still counts as verification; quote its result. Say which suites were not run.
- When unsure whether a change is big enough, run scoped and offer the full run in one line.

## Why

A full AutoTest run costs minutes of the user's time per change. Running it after every small edit wastes that time without finding more bugs than a scoped run.
