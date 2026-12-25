---
name: gemini-executor-workflow
description: Use when handing a plan to Gemini or agy, supervising a running Gemini, or reviewing Gemini's work
---
# Rule: Gemini Executor Workflow

**Scope:** Universal — no project config needed. Applies only in projects where the owner uses Gemini as the implementing executor.

---

## Policy

Roles: **Claude plans and reviews, Gemini implements.** The owner runs Gemini; Claude never claims a plan was executed until artifacts show it.

### Loop

1. Brainstorm (`superpowers:brainstorming`); put forks to the owner with previews.
2. Spec in `<PLAN_DIR>/design/`, plan in `<PLAN_DIR>/implement/` (see `plan-files.md`). Chat holds a pointer and the open question only.
3. Owner runs Gemini, one wave or phase at a time.
4. Claude reviews from artifacts, files credible findings in the bug ledger, and fixes only when the owner says so. A review request never starts later waves.

### A plan Gemini executes correctly

- Header rules: implement in order; never skip an "expect FAIL" step; **never change an expected value to make a test pass**; if a "replace this exact text" anchor is not found, **STOP and report**.
- Read the current files before writing the plan (a previous executor may have changed them). Give whole-file replacements or exact find/replace text to paste as is, also for docs and memory notes. List the compile fixes Gemini may make (for example a missing `using`); any other mismatch stops the run.
- Every test with non-obvious numbers carries an "Expected-value reasoning" paragraph.
- Per task: an Interfaces block (exact names and types), exact Global Constraints, and Review Focus items each pinned to a test.
- Task 0 inspects the checkout and verifies baseline gates. Run that baseline yourself before writing the brief: each suite on its own, because a chained command hides later failures, with failing tests listed by name. Last task is a runtime checklist that tests alone cannot tick.
- Compile and unit gates do not prove runtime. When the product runs in a browser or editor, each task that adds runtime code ends with a runtime gate the executor can run headless (load, act, read console errors and state), not only a frame-0 screenshot. Name the known runtime traps of the framework in Global Constraints (for example async resources read before they load).
- Tests must fail on a stub. A scene test that only checks "the worm moved and one label is non-empty" passed on an empty scene. Assert the wiring the feature needs (each serialized reference, each spawned object type, camera culling, layers).
- Drive runtime checks through the real input path at least once. Tests that write the input model directly (for example `Brain.Throttle = 1`) bypass the input binding, and a fully green suite shipped with a keyboard that did nothing. Add one test that the input source is actually live (action map enabled, handler registered).
- Generated scenes and prefabs: the builder logs an error and stops when an asset loads null; it never saves a half-wired scene. Wire UI listeners at runtime: Unity `onClick.AddListener` at edit time does not serialize, so the buttons are dead in play.
- When a framework provides a lifecycle hook (for example a `StartNavigation` the caller must invoke), grep that something actually calls it before relying on it.
- For a "find and fix" task, write it as diagnose first: list the readings to take, require a one-sentence root cause naming its evidence, allow fixes only for the proven causes, STOP otherwise. Gemini followed this exactly and stopped with the right cause.
- Probe every external fact the plan relies on (library API, CLI behavior, file the tool writes) by running the exact behavior, including the case a guard should block, before writing it into the plan.
- Run the plan itself before handoff: every expected value and command at HEAD, every code block applied and compiled in a scratch copy. Write down what this did not prove. Repeat it after each plan edit.
- Search every test, fixture and caller of what a task deletes, renames or changes. The same task says what happens to each hit, even when a later task deletes that file.
- Name the files Unity rewrites on its own (font assets, `.slnx`) as "leave as found", so nobody reads them as defects or commits them.
- Outward-facing steps (publish, delete, create public repo) are marked OWNER GO. Owner-only secrets steps are written for the owner.
- Commit the plan before handoff when the tool under test rejects dirty trees.

### Headless handoff (Antigravity CLI `agy`)

- Install: the official installer puts `agy.exe` in `%LOCALAPPDATA%\agy\bin` and adds it to the user PATH; shells started earlier do not see it, so call the full path. Read the installer before running it. `agy models` lists models; pick one with `--model <id>`.
- Run `agy --print "read brief X and follow it"`. Put the instructions in a brief file under `<PLAN_DIR>/` (read-first list, scope, hard safety rules, report format).
- Headless mode auto-denies every shell command. A `permissions.allow` list matches exact command strings only, so it cannot cover git or build tools. The working path is `--dangerously-skip-permissions`, which needs explicit owner approval for each launch; if Claude Code's classifier blocks the call, the owner allows that exact call through `/permissions` or, with owner permission, Claude adds that exact command to `.claude/settings.local.json` `permissions.allow` (gitignored). Any change to the model or the prompt text is a new command and needs a new rule. Retry only that call.
- Nothing enforces the brief under skip-permissions, so the brief needs a hard safety block: no push, reset, checkout or clean; no deletes, saves and `PlayerPrefs` included; no service, firewall, process or port changes; no elevation or package installs; stop and report on surprise. Afterward check live state yourself. Back up the save before any Play Mode run.
- Ask for everything in one message: the launch with its exact command, who commits, and any assembly definition change.
- Right before launch, check that the correct Editor is open and not in Play Mode, and that memory is free (below about 6 GB, ask first). The owner may have started playing since they said go.
- The brief asks for an execution log: append after each task with the command and exact counts, never rewrite earlier entries. `PENDING: <reason>` goes after the step's text, never in place of it.
- Exit code 0 does not mean work was done. Check `git log`.
- Live transcript: `%USERPROFILE%\.gemini\antigravity-cli\brain\<conversation id>\.system_generated\logs\transcript.jsonl`. Find yours by the brief's name in its first entries: the newest one can belong to another run. After a relaunch several name the brief; take the newest of those. Pin its conversation id and the process id for the whole run. The `--print` output stays empty until the run ends.
- A file handoff is not a message to Gemini. Never say it was delivered because the file exists.
- Relaunch after a stop: kill the pinned process (exit code 255 is the kill), check `git status` for half-written product files, then pass a resume line in the prompt: tasks done with commit hashes, half-written files to check against the plan, the task to start at, and "read only the files the plan names, then write code". Without that line a fresh session re-reads the repo for 10+ minutes.
- Before launch, copy the model id from `agy models` or the previous launch. A wrong id (`hydrogen-low` instead of `gemini-4-hydrogen-low`) exits 0 within seconds with the error only in the output file: read the log, not the exit code.
- A resume line also works for skipping a task Claude already did: "W5.1 done by Claude in commit X; skip it and start at W5.2".
- Model choice: lower effort (`-low`) finished tasks faster than `-high` on a fully specified plan. All tiers of one model family can hit `503 No capacity` at the same time; a different provider in `agy models` is the fallback.

### Supervising a running Gemini

- Report progress to the owner **once per 3 minutes**, never more often. Use a background watcher that samples every 60 s but prints a progress line only every 3 minutes, so the cadence survives other work.
- Run that watcher as a monitor whose every output line wakes the session; a plain background shell reports only when it ends. A monitor can expire (seen: after 30 minutes): re-arm it and stop the old one.
- Each sample is cheap and read-only: the pinned process alive (not any `agy.exe`), the pinned transcript's `step_index` and last entries, `git log -1` and `git status --short`, and the plan's newly ticked boxes. Progress line: task, step, changed files, alive or dead.
- **Alive is not working.** The watcher alerts at once, outside the 3-minute cadence, when 3 of the last 4 transcript entries are `ERROR_MESSAGE` (for example `503 No capacity available`), when no new step appears for 3 minutes, or when agy exits. A process can sit alive for many minutes retrying API errors.
- Stall or error: report it to the owner with the last step and the error text, plus options (wait, other model, owner takes over); do not restart Gemini or rerun the brief on your own.
- When Gemini stops and reports, suspect the plan first. Check its claim in the code, fix the plan with a note at that task, run the remaining gates yourself, then ask for the relaunch with a resume line.
- Claude Code can kill agy when the PC runs low on memory. Handle it like a stall: report the finished tasks with commit hashes and the half-written files, then wait for the owner's go.
- Plan ticks and the execution log lag behind the work, sometimes until the last minutes. Before calling a stall, look at new files and the last tool calls.
- Long read-only phases (many `read_file` steps, no file changes after about 10 minutes) are worth reporting too; the owner may prefer a lower-effort model or a narrower prompt.
- When the owner takes over mid-plan, let the current task finish: arm a watcher that kills the pinned process as soon as `git log -1` moves past the known hash, then continue from that commit.
- Anomaly (action outside the brief's scope, a forbidden command, unexpected dirt): stop checking on a timer, report immediately and ask the owner.
- Re-pin the watcher at every launch, also when the same brief runs again; a watcher on the previous run reports "dead" while the new run works.
- Stop the loop when agy exits, then run the Review section. Do not edit product files while Gemini is running; read only.
- Never swap shared files the owner's running app hot-reloads (scene lists, project entry points, config) to run your own experiments. Test in a copy or with a separate server; otherwise the owner's open session breaks in confusing ways.

### Review (after Gemini says done)

1. Review from artifacts, never from Gemini's report: `git log`, `git status`, `git diff --stat` against the plan's file map, timestamps, logs, installed state, tags.
2. Run fresh gates yourself and record actual counts and revision. Historical or predicted counts are not gates.
3. Check tests were not weakened: grep the plan's key expected values in the test files, and list every assertion the run removed (`git log -p <base>..HEAD -- <test files>`, or `git diff HEAD` for uncommitted work; lines starting with `-`). A loosened matcher counts as weakening.
4. Reproduce each ticked runtime step. If unobserved, mark it PENDING with the reason. Open every screenshot and evidence file Gemini cites, do not only list them, and ask what else could have produced the same result. Seen: a "Drive view" screenshot showed an instant Win and numbers of 1e14 while the report said "PENDING: none".
5. Triage each PENDING reason. Some are real bugs (a "jump" button called 30 times left the player at the same x), some are wrong test setups (gnaw tried at momentum 87, where the rules smash instead). File the bugs; redo the setups yourself or in the next brief.
6. Recompute any go/no-go decision against the plan's own criteria.
7. Diff deviations from Global Constraints, especially anything touching secrets or unplanned conveniences.
8. Review Gemini's memory and status edits like code; they have contained wrong lessons.
9. A larger-than-expected diff may be right; ask for the justification before calling it churn.
10. Independent reviewer subagents follow `subagent-policy.md`: only on an explicit `superpowers:requesting-code-review` request or user ask; read-only, tailored brief, no recursion.

### Known Gemini habits

- Ticks plan steps it did not observe.
- Writes plausible but wrong explanations; check the evidence source matches the claim.
- Declares GO against the plan's own criteria.
- Leaves checkboxes unticked, writes no report, or skips steps that are hard to do while the owner summarizes "all working".
- Labels items honestly as "observed via code path" or PENDING when the brief defines those words, but its setups for hard items can be wrong; check its numbers against the rules before accepting a PENDING.
- Improves when told: "tick only when observed, otherwise write PENDING with the reason."
- Ships code that passes compile and unit tests but throws at runtime (seen: a layout read before an async image loaded, which blanked the editor). Its frame-0 screenshot looked fine. Reproduce runtime yourself before trusting any visual tick.

### Unity editor runtime checks (Claude or Gemini via Unity MCP)

- Pin the instance first: `set_active_instance` with `Name@hash`, then check `Application.dataPath`. Otherwise a call can reach another open Editor, and `tests_running` may be that Editor's job.
- The MCP bridge drops for 5 to 30 s after a script refresh, a domain reload or entering play. Re-read `mcpforunity://instances` and retry the same call; do not relaunch anything.
- UI filled in `Start` is still empty in the call that opens it. Open it in one call, read or click in the next.
- Per-frame samplers: hook `EditorApplication.update`, store output with `AppDomain.CurrentDomain.SetData`, and read it back in a later `execute_code` call. `Debug.Log` from those callbacks did not reach `read_console`.
- Simulated keys (`InputSystem.QueueStateEvent`) are dropped while the Game view is unfocused when `editorInputBehaviorInPlayMode` respects Game-view focus. Alt-tab and other OS focus tests stay with the owner.
- A run that explodes numerically (positions of 1e13) under a velocity-driven Rigidbody: look for a joint or constraint attached to that body before touching the motion rules. A frame trace of rule position against body position finds the exact step.
- A PlayMode test run flips `ProjectSettings/EditorSettings.asset`; revert it before every commit.

## Why

Gemini follows precise plans faithfully but over-reports its own verification. Pre-verified plans plus artifact-based review caught every defect that status notes missed. Headless runs without a safety block act with no enforcement at all.
