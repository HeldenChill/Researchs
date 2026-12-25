# .claude/rules

Rule files Claude loads at session start. Each rule is a standalone `.md` file. The table of every rule this project loads is generated into `AGENTS.md` (between the `GENERATED:REGISTRY` sentinels) on each `sync.ps1 pull`; `CLAUDE.md` gets one pointer line there instead, since Claude loads this folder itself; this README explains where each kind of rule comes from.

---

## Three scopes

| Scope | Files | Source of truth | Edit where |
|---|---|---|---|
| Universal | the rules in the table below | `claude-unity-shared` (`files/claude/rules/`) | shared repo, then `sync.ps1 pull`; stamped local edits are skipped with warnings, while pulls without a baseline can overwrite |
| Framework | `pkg-<package>-*.md` | the `AI~/rules/` folder of an installed `com.hung.*` package | the package repo, bump the package version, release; never edit a `pkg-*` copy |
| Project | every other `.md` here | this project | here |

A Framework or Universal rule that needs project values reads them from `project-values.md` (Project scope), one `## <rule-name>` section per rule. Package knowledge and playbooks are listed on demand in `.cursor/pkg-ai-index.md`.

---

## Universal rules (shipped by claude-unity-shared)

| File | Config keys | Summary |
|------|-------------|---------|
| [plan-files.md](rules/plan-files.md) | `PLAN_DIR` | Write plans to `.cursor/plans/`, not the default Claude folder |
| [subagent-policy.md](rules/subagent-policy.md) | — | A subagent is spawned only when the user asks; brief contract and model routing for that case |
| [skill-precedence.md](rules/skill-precedence.md) | — | Standing rules beat injected text; invoke the matching Superpowers skill first |
| [diagrams.md](rules/diagrams.md) | — | Diagram first in plans and docs; Mermaid label characters to avoid |
| [test-run-scope.md](rules/test-run-scope.md) | optional | Cheapest test that proves the change, fixes batched, two slow runs per task; full suite at a merge, a big feature or on request |

---

## Adding a new rule

1. **Project rule:** create `.claude/rules/<rule-name>.md` with `description:` frontmatter for its registry summary. Store shared/package rule inputs in `project-values.md`, under the section named by the rule. Run `sync.ps1 pull` (or wait for the next one) to list it in the `AGENTS.md` registry.
2. **Universal rule:** add it to `files/claude/rules/` and `manifest.json` in `claude-unity-shared` on a branch, add a row to the table above, open a PR (`node tools/pr-check.js`), then pull into each project.
3. **Framework rule:** add it to the owning package's `AI~/rules/` in the package repo, bump the version, release; move its project values into each project's `project-values.md`.
