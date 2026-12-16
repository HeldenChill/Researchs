#!/usr/bin/env node
// SessionStart hook: points the model at project memory within a fixed budget.
// Prints the HUB rows of the memory index plus how to grep the full index (repair plan Q1 c).
// Claude Code replaces hook output above its limit with a short preview, so the budget is hard.
const fs = require("fs");
const path = require("path");

const BUDGET = 3000;
const INDEX_REL = ".cursor/memory/mem-arch-assemblies-canonical.md";

// ponytail: copy of lib/index.js indexRel, so the hook never depends on the audit lib.
function indexRel(root) {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(root, "project.config.json"), "utf8").replace(/^﻿/, "")).MEMORY_MASTER_INDEX;
    if (typeof v === "string" && v && !path.isAbsolute(v) && !/^[\\/]/.test(v) && !v.includes("..")) return v.replace(/\\/g, "/");
  } catch (e) { /* missing or invalid config */ }
  return INDEX_REL;
}

function hubRows(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\|\s*HUB:\s*([^|]+?)\s*\|\s*`?([^|`\s]+\.md)`?\s*\|\s*$/);
    if (m) {
      const target = m[2].trim();
      if (path.isAbsolute(target) || target.startsWith('/') || target.startsWith('\\') || target.includes('..')) {
        continue;
      }
      rows.push(`  - ${m[1].trim()} -> ${target}`);
    }
  }
  return rows;
}

function build(text, budget, rel = INDEX_REL) {
  const head =
    "PROJECT MEMORY (memory-first: .claude/rules/memory-first-workflow.md). Before reading source, check memory.\n" +
    `Find any topic: grep -i "<keyword>" ${rel}  (rows: | description | \`mem-file.md\` |), then read that .cursor/memory file.\n` +
    "Domain hubs (special hubs like bugs/README.md index their domain children):";
  let out = head;
  for (const r of hubRows(text)) {
    if (out.length + 1 + r.length > budget) break;
    out += "\n" + r;
  }
  return out;
}

module.exports = { build, BUDGET, hubRows, indexRel };

if (require.main === module) {
  let input = "";
  process.stdin.on("data", (c) => { input += c; });
  process.stdin.on("end", () => {
    try {
      // Echo the event we were registered under: a project whose settings.json was not regenerated yet
      // still runs this hook on UserPromptSubmit.
      let event = "SessionStart";
      try { event = JSON.parse(input).hook_event_name || event; } catch (e) { /* no or bad payload */ }
      const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
      const rel = indexRel(root);
      const file = path.join(root, rel);
      if (!fs.existsSync(file)) return;
      const additionalContext = build(fs.readFileSync(file, "utf8"), BUDGET, rel);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext } }));
    } catch (e) {
      // A hook must never break the prompt.
    }
  });
}
