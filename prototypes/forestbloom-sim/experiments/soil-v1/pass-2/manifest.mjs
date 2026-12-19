// Run last: node manifest.mjs > MANIFEST.json
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
const sha = (f) => createHash('sha256').update(readFileSync(f, 'utf8').replaceAll('\r\n', '\n')).digest('hex').slice(0, 16), list = (d, p) => Object.fromEntries(readdirSync(d).filter((f) => p.test(f)).sort().map((f) => [f, sha(`${d}/${f}`)]));
console.log(JSON.stringify({ node: process.version, base: 'f2dd48e plus this pass', k: 0.25, deltas: [0.25, 0.5, 0.75, 1, 1.25, 1.5], seeds: 'games 1 to 10, full games only; controlled boards have no randomness',
  engine: list('../../../src', /\.js$/), scripts: list('.', /\.mjs$/), results: list('results', /./) }, null, 1));
