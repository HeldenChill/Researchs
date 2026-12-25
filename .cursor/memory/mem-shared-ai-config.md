# Memory: Shared AI Config — Sync System

**ID:** `mem-shared-ai-config` — Recall for the central sync system that keeps Claude/Cursor AI config consistent across projects.

---

## What this system is

This project's `.claude/` and `.cursor/` AI config comes from three scopes:

| Scope | What | Source of truth | Reaches the project by |
|---|---|---|---|
| Universal | rules, hooks, tools, playbooks, the settings base and this memory, the same in every project | `claude-unity-shared` (`files/`, listed in `manifest.json`) | `sync.ps1 pull` |
| Framework | `pkg-<package>-*` rules, hooks, tools and skills, plus `.cursor/pkg-ai-index.md` | the `AI~/` folder of each installed `com.hung.*` package (`Package_Repo`, shipped by a release tag) | `sync.ps1 pull` reads `Packages/packages-lock.json` and copies them |
| Project | everything else: project rules, `project-values.md`, memories, plans, playbooks | this project | hand-written, never touched by sync |

Location of the shared repo: pass `-SharedRepo <path>` to `sync.ps1` or set `$env:SHARED_CONFIG_DIR`; with neither, it looks in its own folder, then for `claude-unity-shared` next to the project. Full mechanics: `docs/sync-system.md` in the shared repo.

---

## Generated files (never edit by hand)

| File | Made from |
|---|---|
| `.claude/settings.json` `hooks` key | the Universal base `files/claude/settings.json` + every installed package's `AI~/hooks/hooks.json`; the project's own hooks and every other key in the file are kept |
| `.claude/rules/pkg-*.md`, `.claude/hooks/pkg-*`, `.claude/tools/pkg-*`, `.claude/skills/pkg-*/` | installed packages' `AI~/` folders; each carries a `GENERATED from com.hung.<x>@<version>` header |
| `.cursor/pkg-ai-index.md` | installed packages' `AI~/knowledge/` and `AI~/playbooks/` |
| the table between `<!-- GENERATED:REGISTRY:BEGIN -->` and `<!-- GENERATED:REGISTRY:END -->` in `AGENTS.md` | every `.claude/rules/*.md`, tagged Universal / Framework / Project |
| the block between `<!-- GENERATED:CORE:BEGIN -->` and `<!-- GENERATED:CORE:END -->` in `AGENTS.md` | the rules with `core: true` frontmatter plus the shared flow; this is how Gemini and Codex get them |
| the one pointer line between the same sentinels in `CLAUDE.md` | `.claude/rules/` and the project's non-`pkg-` skills under `.claude/skills/` |
| `.claude/shared-sync.json` | the shared commit of the last real pull; written only when the shared sources are committed |

To change a generated file, edit its source (master, or the package in `Package_Repo` with a version bump and release) and pull again. Text outside the registry sentinels in `CLAUDE.md` / `AGENTS.md` is hand-written and kept.

---

## The three buckets (Universal scope)

Every Universal file is classified in `manifest.json` by bucket:

| Bucket | What it means | Safe to edit per-project? |
|--------|---------------|--------------------------|
| **universal** | Byte-identical everywhere (line endings ignored); no substitution | Edit shared source; stamped local edits are skipped with warnings |
| **templated** | Contains `{{...}}` placeholders in master; project copy has real values | Edit shared source; stamped local edits are skipped with warnings |
| **local** | NOT in manifest; sync never touches it | Yes — always safe |

**Local files** include feature memories, plans (`.cursor/plans/`), project rules, `project-values.md` and `settings.local.json`.

**Gemini / Antigravity / Codex config:** `GEMINI.md` is seeded from `files/gemini/` when missing and never overwritten; `.agents/rules/` is retired. Universal: the skill folders under `.agents/skills/` listed in `manifest.json` `skillDirs` (Superpowers workflow skills + `caveman`, copied from upstream; `subagent-driven-development` and `dispatching-parallel-agents` are deliberately not shipped). A shipped file is rewritten when missing or different, unless edited locally since the last pull; an extra file is deleted only when master shipped it at the last pull and it is unedited, else kept with a warning. Project-only Gemini skills live in other `.agents/skills/<name>/` folders and are local.

**Retired files:** `manifest.json` `removed` lists files master no longer ships. When packages resolve, pull deletes a project's copy only if it equals the archived source or, for universal files, any version master ever shipped (BOM and line endings ignored); an edited copy is kept with a warning, to merge or delete by hand.

---

## When you edit AI config in this project

1. **Is it a generated file?** Edit its source instead (table above).
2. **Is the file listed in `manifest.json` `files`?** No → it is local; edit freely. Yes → it is Universal; continue.
3. **Should every project get the change?** Edit the master copy on a branch of `claude-unity-shared` (or edit here and `sync.ps1 push` while master is on a branch — push refuses `main`/`master`), run `node tools/pr-check.js`, open a PR. After the owner merges, `sync.ps1 pull` in each project and commit there.
4. **Is the value project-specific?** It does not belong in a Universal or Framework file: put it in `.claude/rules/project-values.md` (the section named after the rule) or in a local memory.
5. Run `sync.ps1 pull -WhatIf` before every pull. With a valid baseline, divergent local Universal edits are skipped with a warning; without one, existing manifested files can be overwritten. Generated outputs have no such local-edit guard.

---

## The canonical project memory registry

`mem-arch-assemblies-canonical.md` holds the project's `## Memory index` table. Add new Project memories as two-column rows inside `LOCAL-MEMORY-INDEX` boundaries. The master context is a domain hub, not another mandatory registry.

The current manifest does not list the canonical architecture/index file; it is Project-owned and is not rewritten by current pull or exported by current push. Older active-splice descriptions are historical. Check current manifest membership before assuming ownership.

The shared SessionStart memory hook reads this index, emits `HUB:` rows within a 3,000-character budget and tells the model how to search the full registry. It does not inject all memory bodies or all registry rows.

---

## Playbook standard

A playbook in `.cursor/playbooks/` is a procedure done more than once, read on demand.

- **Linked:** a rule, `project-values.md` or an indexed memory points to it where the need comes up. Nobody finds a playbook without a link.
- **Short:** about 20 KB at most, so one read takes all of it.
- **Procedure only:** dated lessons, run logs and evidence go to `<name>-lessons.md` next to it, linked from the playbook.
- **Right home:** a constraint is a rule, a fact is a memory. Use a skill only when no rule or memory would naturally point to the procedure, because every skill description loads each session.
- **Old oversized playbooks:** split them when you next work on them, not in a separate cleanup.

---

## The two sync directions

| Direction | Command | What it does |
|-----------|---------|--------------|
| pull | `.\sync.ps1 pull -SharedRepo <path>` | Master fills tokens and writes Universal files and skill folders, skipping any file edited locally since the stamped commit (`WARNING locally edited`; send it upstream with push). In skill folders it deletes files master stopped shipping, only if unedited. Then it deletes unedited retired files (skipped while a package is unresolved), installs package `AI~` folders, merges `settings.json` hooks, writes the package index, the registry and the stamp. No commit. |
| push | `.\sync.ps1 push -SharedRepo <path>` | Project de-tokenizes and writes master files. Only while master is on a branch. Then commit there and open a PR. |

Always run with `-WhatIf` first.

---

## Supporting docs

- Adoption, routine sync, sharing a skill, handing a plan to Gemini: `docs/ai-config-adoption.md` in the shared repo
- Shrinking what a session loads: `docs/reduce-coldstart-context.md` in the shared repo
- Full mechanics, gotchas, and extension guide: `docs/sync-system.md` in the shared repo
- Token values for this project: `project.config.json` in this project root
- File-to-bucket mapping and the `removed` list: `manifest.json` in the shared repo

## When a shared hook errors

- **`require is not defined in ES module scope`** on every prompt or every Edit/Write: the project root `package.json` sets `"type": "module"`, so Node loads the CommonJS hooks and tools under `.claude/` as ES modules. `.claude/package.json` (`{ "type": "commonjs" }`, Universal since 2026-10-18) scopes them back; if it is missing, run `sync.ps1 pull`.
- **Check every project before calling a hook problem universal:** run each command in `.claude/settings.json` `hooks` with a dummy JSON payload on stdin and `CLAUDE_PROJECT_DIR` set; a non-zero exit with stderr is what the Claude UI shows as a hook error.
- A PostToolUse `memUnregistered` right after creating a `mem-*.md` is expected when its index row is added in the next edit; re-run `node .claude/tools/ai-audit/check-ai-index.js` after the batch.

---

## OpenCode / DeepSeek (project-bound AI tooling config)

OpenCode reads this project's root `AGENTS.md` automatically (it wins over
`CLAUDE.md`) and auto-discovers skills from `.agents/skills/` and
`.claude/skills/`, so the generated rule registry and shipped skills reach
OpenCode without extra setup. OpenCode has no Claude hook bridge: it does
not run the memory-index injector or the PostToolUse index check, so the
`AGENTS.md` core flow must carry memory-first and the explicit
`node .claude/tools/ai-audit/check-ai-index.js --project .` step.

Model/provider config is **project-bound, not master-synced**. Put
`opencode.json` (or `opencode.jsonc`) in the project root; global defaults
go in `~/.config/opencode/opencode.json`. Sync is via git only — no
`sync.ps1` for OpenCode files. Per-machine secrets stay out of the repo:
either run `opencode auth login` and select DeepSeek, or set
`DEEPSEEK_API_KEY` and reference it with `{env:DEEPSEEK_API_KEY}`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "model": "deepseek/deepseek-flash",
  "small_model": "deepseek/deepseek-flash",
  "provider": {
    "deepseek": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "DeepSeek",
      "options": { "baseURL": "https://api.deepseek.com", "apiKey": "{env:DEEPSEEK_API_KEY}" },
      "models": {
        "deepseek-flash": { "name": "DeepSeek-V4.1-Flash" },
        "deepseek-v4-pro": { "name": "DeepSeek-V4-Pro" }
      }
    }
  }
}
```

If the built-in DeepSeek provider already lists V4 models, `opencode auth
login` plus `/models` is enough; the `provider` block above is only needed
for exact `deepseek-flash` / `deepseek-v4-pro` model IDs. Treat every
OpenCode file as a `local` bucket entry: do not add it to the shared
manifest. If a project does not use OpenCode, the files are absent and this
section does not apply.

## Audit repository guards

Portable scenarios use `guardRepos: ["shared-config"]`. Supply the actual shared Git root with `--shared-repo` or `SHARED_CONFIG_DIR`; the CLI value takes precedence. No machine-drive fallback is guessed.

Before an L3 run, use `run-scenarios.js --preflight` with the intended project/scenario/shared-repo inputs. It resolves selected guards and validates exact Git roots and clean state without creating output/worktrees, invoking clients or restoring repositories. Normal runs perform this validation before worktree mutation and again before each guarded run. A guard is not a general-purpose cleanup command.

AppsFlyer maintenance skill was retired from shared delivery. Existing unchanged installed copies are removed through the retirement manifest; SDK integration itself is unaffected.

## Bug memory and audit organization

Bug memories and audit reports are project-owned data. Universal skill `bug-memory-and-audits` and validator `validate-bug-memory.js` are delivered by shared sync. Project bug data, catalogs (`.cursor/audits/`), and bug records (`.cursor/memory/bugs/`) are never synchronized from master.
