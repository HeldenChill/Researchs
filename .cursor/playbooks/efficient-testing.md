# Playbook: Efficient Testing

**Use when:** choosing, starting or judging a test run, or when a suite is slow, flaky or mostly red.
**Outcome:** the change is proven with the least waiting. How much to run is set by the rule `.claude/rules/test-run-scope.md`; this page is the method.

```mermaid
flowchart TD
    W[Write all fixes of the task] --> R[Read the diff and its callers]
    R --> B[Build every touched assembly]
    B --> Q{Can a fast test reach it}
    Q -->|yes| F[Exact fixture or class]
    Q -->|no| S[One slow run, smallest suite]
    F --> D{Red}
    S --> D
    D -->|no| E[Report passed of total and gaps]
    D -->|yes| T[Read logs, find the first red in time]
    T -->|game| X[Fix all reds together, second run]
    T -->|test, tool or environment| L[File it, tell the user, stop]
    X --> A[A third slow run needs the user]
```

## 1. Cost ladder

| Level | Typical cost | Proves | Cannot prove |
|---|---|---|---|
| Reading the diff and callers | no waiting | wrong logic, missed callers, missing cleanup | behavior at runtime |
| `dotnet build` of one assembly | seconds | types, references | behavior |
| EditMode fixture | seconds | pure rules, both red and green | scenes, physics, timing |
| In-process PlayMode class | under a minute | server rules, ownership, lifecycle | real screens, real scene load |
| One Play-mode case or suite | minutes | one gameplay area | the rest of the game |
| All suites, two windows, device | many minutes | nothing leaked between systems | looks and feel |

Move logic down the ladder: put a new rule in a pure class, so that an EditMode test can reach it. Write a slow case only for what a fast one cannot show.

## 2. Before a slow run

1. All fixes of the task are written. Do not start a run you already plan to repeat.
2. Nobody is playing in the Editor. A session you did not start is not yours to stop.
3. The new code is loaded: compile finished without errors and the assembly file is newer than the last edit.
4. The filter is exact. Use full class names: a loose word can match a namespace and start every test in the project.
5. Free memory, ports and other heavy programs are checked when the run needs them.
6. The user knows: one line with what runs, how long it takes and whether windows open.

## 3. During the run

- Check once, about a minute in, that it really started and that the case count is right. Then work on documents and wait for the end; no polling.
- Do not edit code, refresh or probe the Editor. That recompiles or freezes the game and spoils the run.
- Stop early only when the log already proves the run is worthless, such as a broken setup in the first cases. It counts toward the budget.
- One Editor runs one test job at a time. After a timed-out start, look for the first run before starting another.

## 4. Read a red once

1. Read passed of total, not the exit code. A total of zero means the filter matched nothing.
2. Sort reds by time. The first is the real one; later ones often follow from it.
3. Many reds with the same code: suspect one shared cause, such as state left by an earlier case.
4. Compare with the ledger and the last green run of the same case.
5. Decide who is at fault before editing.

| Sign | Likely cause | Do |
|---|---|---|
| Red in the suite, green alone | state leaked from an earlier case | fix the reset, not the case |
| Red both ways | game or test bug | read the failing step in code |
| Two machines agree on a wrong value | test setup or game logic, not the network | look for who wrote the value |
| Two machines differ | sync | log the value on both sides at the same moment |
| Red with the change switched off too | not yours | file it, move on |
| Expected value contradicts the design | design question | ask, do not edit the case |

If logs cannot answer, add **one** temporary log that separates the possible causes, use the next allowed run for it, then remove the log. Do not rerun and hope.

## 5. Suites that do not waste runs

- **Clean slate before every case.** Restore health, position, seats, spawned objects and the server's copy of shared state, and restart a run that the last case ended. One dead player character can otherwise turn every later case red.
- **Every wait has a fail code** and a time limit; a failure prints positions and state, so a red explains itself without a rerun.
- **Fail early** when a precondition is missing. Later checks must not pass on nothing.
- **A case must be able to fail** for the thing it claims. Prove it once, in a fast test where possible.
- **Test helpers act like the game.** Move characters through the game's own teleport or request, or the helper creates bugs the game does not have.
- **Single cases must be runnable**, and an unknown case name must stop with an error.
- Take expected values from config, not from a guess.

## 6. What green does not show

A green run is no proof for looks. For a visual change take a before and after picture with the same camera, read the whole picture, count what is visible against the state, and show both to the user. State which paths the test skipped, for example a teleport instead of a walk.

## 7. Asking for one more run

One line with reason, exact cases and time: "The reset changed, so I want to run cases A and B once more, about 2 minutes. OK?" Do not offer a rerun only to call a red flaky: one green run proves little.

## 8. Project values (optional)

A project with special slow runs adds this to `.claude/rules/project-values.md`:

```markdown
## `test-run-scope`

- Slow runs here: <suite or command>, about <minutes>.
- Fast in-process tests: <assembly>, about <seconds> per class.
- Budget: <number> slow runs per task.
- Run guide: <project playbook>.
```
