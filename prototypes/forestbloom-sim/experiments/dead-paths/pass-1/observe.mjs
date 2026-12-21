// Prints prediction vs observation per executed case (reads saved traces only). Run: node observe.mjs
import fs from 'node:fs';
const dir = 'evidence-v3/traces';
for (const f of fs.readdirSync(dir).filter((x) => x.startsWith('C')).sort()) {
  const r = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
  console.log(`\n## ${f.replace('.json', '')}\nprediction: ${r.prediction}\nobserved: ${JSON.stringify(r.observed)}`);
}
