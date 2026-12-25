<#
.SYNOPSIS
  Sync shared Claude/Cursor AI config between a central repo and a Unity project.

.DESCRIPTION
  Run pull and push from inside a target project root (the folder containing project.config.json).

  Directions:
    pull  (default)  master repo -> project.   Fills double-brace placeholders from project.config.json.
    push             project -> master repo.    De-tokenizes project values back to double-brace placeholders.
    status           print the sync state of every project near the shared repo. Reads only; runs from any folder.

  Buckets (from manifest.json):
    universal  copied verbatim both ways.
    templated  pull: placeholder -> value.  push: value -> placeholder.

  LOCAL files (feature memories, plans, settings.local.json) are NOT in the
  manifest and are never read or written by this script.

  The work runs in tools/sync/run.js (Node): the manifest loop, then on pull it deletes files master
  retired (only unedited copies), installs AI~ folders of installed com.hung.* packages as
  pkg-* files, generates .claude/settings.json and .cursor/pkg-ai-index.md, and refreshes the
  rule registry between GENERATED:REGISTRY sentinels in CLAUDE.md / AGENTS.md, fills the core rules
  between GENERATED:CORE sentinels in AGENTS.md, and seeds GEMINI.md when it is missing.
  push refuses to run while the shared repo is on main or master.

.PARAMETER Direction
  pull | push | status   (default pull)

.PARAMETER SharedRepo
  Path to the master repo. Defaults to env SHARED_CONFIG_DIR, then this script's own folder when it
  is the master repo, then a claude-unity-shared folder next to the project.

.PARAMETER WhatIf
  Dry-run: print what would change, write nothing.

.PARAMETER VerboseDiff
  With -WhatIf, also print a per-file line-count delta.

.EXAMPLE
  .\sync.ps1                       # pull master -> this project (review, then commit yourself)
.EXAMPLE
  .\sync.ps1 -WhatIf               # dry-run pull
.EXAMPLE
  .\sync.ps1 push -WhatIf          # preview pushing local edits up to master
.EXAMPLE
  .\sync.ps1 status                # which projects are behind
#>
[CmdletBinding()]
param(
  [Parameter(Position = 0)]
  [ValidateSet('pull', 'push', 'status')]
  [string]$Direction = 'pull',

  [string]$SharedRepo,

  [switch]$WhatIf,

  [switch]$VerboseDiff
)

$ErrorActionPreference = 'Stop'

# --- Resolve paths ---------------------------------------------------------
$ProjectRoot = (Get-Location).Path
$ConfigPath  = Join-Path $ProjectRoot 'project.config.json'

if ($Direction -ne 'status' -and -not (Test-Path $ConfigPath)) {
  Write-Error "project.config.json not found in $ProjectRoot. Run this from a project root, or copy project.config.template.json from the shared repo and fill it in."
  exit 1
}

if (-not $SharedRepo) {
  if ($env:SHARED_CONFIG_DIR) { $SharedRepo = $env:SHARED_CONFIG_DIR }
  elseif (Test-Path (Join-Path $PSScriptRoot 'manifest.json')) { $SharedRepo = $PSScriptRoot }
  else { $SharedRepo = Join-Path (Split-Path $ProjectRoot -Parent) 'claude-unity-shared' }
}
if (-not (Test-Path $SharedRepo)) {
  Write-Error "Shared repo not found: $SharedRepo. Pass -SharedRepo <path> or set `$env:SHARED_CONFIG_DIR."
  exit 1
}

$ManifestPath = Join-Path $SharedRepo 'manifest.json'
if (-not (Test-Path $ManifestPath)) {
  Write-Error "manifest.json not found in shared repo: $ManifestPath"
  exit 1
}

if ($Direction -eq 'push') {
  $branch = (& git -C $SharedRepo rev-parse --abbrev-ref HEAD).Trim()
  if ($branch -eq 'main' -or $branch -eq 'master') {
    Write-Error "Refusing to push into the shared repo on '$branch'. Create a branch first: git -C `"$SharedRepo`" checkout -b <topic>; then open a PR (DQ6)."
    exit 1
  }
}

if ($Direction -eq 'status') {
  & node (Join-Path $SharedRepo 'tools\sync\status.js') --shared $SharedRepo
  exit $LASTEXITCODE
}

# --- Everything else runs in Node -----------------------------------------
$nodeArgs = @((Join-Path $SharedRepo 'tools\sync\run.js'), '--direction', $Direction, '--project', $ProjectRoot, '--shared', $SharedRepo)
if ($WhatIf) { $nodeArgs += '--whatif' }
if ($VerboseDiff) { $nodeArgs += '--verbose-diff' }
& node @nodeArgs
exit $LASTEXITCODE
