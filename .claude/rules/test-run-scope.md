---
core: true
description: Cheapest test that can prove the change, fixes batched, at most two slow runs per task; full suite only at a merge, a big feature or on request
---
# Rule: Test Run Scope

**Scope:** Universal — no project config needed. A project may name its slow runs and tighten the budget in `project-values.md` § `test-run-scope`.

---

## Policy

A **slow run** makes the user wait or takes over their Editor: Play-mode AutoTest suites, two-window or device runs, unfiltered test assemblies. Use the first row that can prove the change.

| Change | Run |
|---|---|
| Text, comment, docs, dead code | build only |
| One or two small bugs; one class, pure logic | read the code path, build, the exact EditMode fixture |
| Several classes in one feature | EditMode filter for that feature's fixtures |
| Rule that a fast in-process test can reach | that one test class |
| Visual or timing tweak | targeted probe or screenshot of one case, never a suite |
| Shows only in the running game, one area | that area's single suite, once |
| Big feature (several systems, shared flow, final gate of a plan), merge, or the user asks | full EditMode + all suites, once |

1. **Read before you run.** Review the diff and its callers first; reading is cheaper than a run and finds more.
2. **Batch.** Write all fixes of the task, then verify once. Collect all reds and fix them together.
3. **Budget: two slow runs per task**, reruns, single cases and aborted starts included. Before a third, ask in one line: the reason and the exact cases.
4. **Triage a red from its logs before any rerun.** Many reds with one code usually have one cause: find the first in time. A red caused by the test, tool or environment: file it, tell the user, stop.
5. **Red then green only in fast tests.** Never break a fix on purpose in a slow run.
6. **Report honestly.** Quote passed of total, say what no test covered and which code the run covered. Zero tests run is not a pass.

This wins over the per-fix test cycle of skills (TDD, executing-plans, verification) and over plan steps that ask for more: "full suite" in a plan is a ceiling, not a floor. When unsure, run scoped and offer the full run in one line.

How to run fast, read reds and keep suites trustworthy: `.cursor/playbooks/efficient-testing.md`.

## Why

Slow runs cost the user minutes each and rarely find more than a scoped run. In one measured session testing took about half of 4.5 hours.
