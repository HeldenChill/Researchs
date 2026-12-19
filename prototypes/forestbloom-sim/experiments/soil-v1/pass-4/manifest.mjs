// Run last: node manifest.mjs   (writes MANIFEST.json)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const all = (d, p) => Object.fromEntries(readdirSync(d).filter((f) => p.test(f)).sort().map((f) => [`${d}/${f}`, sha(`${d}/${f}`)]));
writeFileSync('MANIFEST.json', JSON.stringify({ node: process.version, branch: sh('git branch --show-current'), commit: sh('git rev-parse HEAD'), note: 'Commit plus uncommitted local edits. Input hashes below identify the exact files used.',
  uncommitted: sh('git status --porcelain -- ../../..').split('\n').map((l) => l.trim()),
  parameters: { k: 0.25, delta: [0.5, 0.75], soilLegacy: 4, soilChargeCaptured: true, scoring: 'd', roster: 'pass 3 baseline or convertOnly', modes: { idle: 'in 0', pull: 'in 2', push: 'out 2' }, farmer: { seeds: '1301-1330', seasons: 80 }, plan8: { seeds: '1301-1312', seasons: 40 } },
  commands: ['node --test transport.test.mjs', 'node run.mjs', 'node summarize.mjs', 'python verify.py > verify.txt', 'node trace.mjs', 'node mechanism.mjs > mechanism.md', 'node manifest.mjs'],
  inputs: { ...all('../../../src', /\.js$/), '../lib.mjs': sha('../lib.mjs'), ...all('../pass-3', /./), '../pass-2/games.mjs': sha('../pass-2/games.mjs'), '../pass-2/util.mjs': sha('../pass-2/util.mjs') }, artifacts: all('.', /^(?!MANIFEST).*/) }, null, 1) + '\n');
