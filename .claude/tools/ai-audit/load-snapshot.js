#!/usr/bin/env node
'use strict';
// L1 load snapshot: what each client loads at session start, and which policies are reachable.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const lib = require('./lib/index');

function fileEntry(root, rel) {
  const text = lib.readText(path.join(root, rel));
  return text == null ? null : { path: rel, bytes: Buffer.byteLength(text), text };
}

function runHook(root) {
  const hook = path.join(root, '.claude', 'hooks', 'memory-index-injector.js');
  if (!fs.existsSync(hook)) return '';
  const r = spawnSync('node', [hook], {
    input: '{}', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
  try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext || ''; } catch { return ''; }
}

function isCore(text) {
  const fm = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return fm != null && /^core:\s*true\s*$/m.test(fm[1]);
}

function listSkills(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'SKILL.md')))
    .map((e) => e.name)
    .sort();
}

function snapshot(root, policies, opts = {}) {
  const hookLimit = opts.hookLimit ?? 10000;
  const previewBytes = opts.previewBytes ?? 2000;

  const rulesDir = path.join(root, '.claude', 'rules');
  const ruleFiles = fs.existsSync(rulesDir)
    ? fs.readdirSync(rulesDir).filter((f) => f.endsWith('.md')).sort().map((f) => `.claude/rules/${f}`)
    : [];
  const claudeFiles = ['CLAUDE.md', ...ruleFiles].map((r) => fileEntry(root, r)).filter(Boolean);
  const geminiFiles = ['GEMINI.md', 'AGENTS.md'].map((r) => fileEntry(root, r)).filter(Boolean);
  const codexFiles = ['AGENTS.md'].map((r) => fileEntry(root, r)).filter(Boolean);

  const claudeSkills = listSkills(path.join(root, '.claude', 'skills'));
  const agentSkills = listSkills(path.join(root, '.agents', 'skills'));
  const geminiSkills = agentSkills;
  const codexSkills = agentSkills;

  const hook = runHook(root);
  const visible = hook.length > hookLimit ? hook.slice(0, previewBytes) : hook;
  const claudeText = claudeFiles.map((f) => f.text).join('\n') + '\n' + visible;
  const geminiText = geminiFiles.map((f) => f.text).join('\n');
  const codexText = codexFiles.map((f) => f.text).join('\n');

  const REQUIRED_SKILLS = ['gemini-executor-workflow', 'bug-memory-and-audits'];
  const coreHeadings = [];
  for (const r of ruleFiles) {
    const text = lib.readText(path.join(root, r));
    if (text && isCore(text)) {
      const heading = text.split(/\r?\n/).find((l) => l.startsWith('# '));
      if (heading) coreHeadings.push(heading);
    }
  }

  const clients = [
    { client: 'claude', text: claudeText, skills: claudeSkills },
    { client: 'gemini', text: geminiText, skills: geminiSkills },
    { client: 'codex', text: codexText, skills: codexSkills },
  ];

  const missing = [];
  for (const { client, text, skills } of clients) {
    for (const h of coreHeadings) {
      if (!text.includes(h)) missing.push({ client, item: h });
    }
    for (const s of REQUIRED_SKILLS) {
      if (!skills.includes(s)) missing.push({ client, item: s });
    }
  }

  return {
    claude: {
      files: claudeFiles.map(({ path: p, bytes }) => ({ path: p, bytes })),
      skills: claudeSkills,
      hookBytes: hook.length,
      hookVisibleBytes: visible.length,
    },
    gemini: {
      files: geminiFiles.map(({ path: p, bytes }) => ({ path: p, bytes })),
      skills: geminiSkills,
    },
    codex: {
      files: codexFiles.map(({ path: p, bytes }) => ({ path: p, bytes })),
      skills: codexSkills,
    },
    pkgRules: ruleFiles.filter((r) => /\/pkg-[^/]+\.md$/.test(r)).length,
    policies: policies.map((p) => ({
      id: p.id,
      flows: p.flows,
      claude: lib.re(p.anchor).test(claudeText),
      gemini: lib.re(p.anchor).test(geminiText),
      codex: lib.re(p.anchor).test(codexText),
    })),
    parity: { missing },
  };
}

function argValue(name, dflt) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : dflt;
}

if (require.main === module) {
  const root = path.resolve(argValue('--project', process.cwd()));
  const policies = JSON.parse(fs.readFileSync(argValue('--policies'), 'utf8'));
  const snap = snapshot(root, policies, {
    hookLimit: Number(argValue('--hook-limit', 10000)),
    previewBytes: Number(argValue('--preview', 2000)),
  });
  process.stdout.write(JSON.stringify({ project: root, ...snap }, null, 2));
}

module.exports = { snapshot };
