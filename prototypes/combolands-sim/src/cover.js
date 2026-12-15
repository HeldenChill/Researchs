// Coverage report (CL-9): a row is covered when validateRow passes, it uses no custom word,
// and every kind it names is a row or a nature row.
import { validateRow, NATURE_ROWS } from './words.js';

const asList = (k) => (k == null ? [] : Array.isArray(k) ? k : [k]);

function kindsOf(row) {
  const out = [];
  const fromFilter = (f) => { if (f) out.push(...asList(f.kind)); };
  for (const n of row.needs ?? []) fromFilter((n.adjacent ?? n.global)?.filter);
  for (const rule of row.rules ?? []) {
    fromFilter(rule.when?.filter);
    fromFilter(rule.select?.filter);
    for (const d of rule.do ?? []) {
      fromFilter(d.select?.filter);
      if (d.kind != null && d.kind !== 'event' && d.kind !== 'target') out.push(...asList(d.kind));
    }
  }
  return out;
}

// Checks validateRow does not make, for parts of a row week.js would silently ignore (found in batch 1).
const EVENTS = ['created', 'removed', 'ran', 'activated', 'scored', 'grown', 'transformed', 'changed', 'gained']; // grown CL-14; transformed, changed CL-15 // state.js and week.js; activated = run by activate; scored CL-12
const COUNTERS = ['score', 'gold', 'potions', 'blueprints', 'votes', 'upgrades', 'heirloomValue', 'heirlooms', 'councilVote', 'paints', 'packs', 'rerolls', 'removes', 'enchant']; // potions CL-12 // makeState in state.js
const NEEDS_KEYS = ['filter', 'min', 'max', 'orth']; // max CL-12, orth CL-14
const NEED_SCOPES = ['adjacent', 'global', 'range']; // global, range CL-14

function interpreterErrors(row) {
  const errs = [];
  const nm = row.name ?? '?';
  for (const n of row.needs ?? []) {
    for (const k of Object.keys(n)) if (!NEED_SCOPES.includes(k)) errs.push(`${nm}: needs scope ${k} is ignored`);
    for (const k of Object.keys(n.range ?? {})) if (!['r', 'allTerrain'].includes(k)) errs.push(`${nm}: needs key ${k} is ignored`);
    for (const k of Object.keys(n.adjacent ?? n.global ?? {})) if (!NEEDS_KEYS.includes(k) || (k === 'orth' && !n.adjacent)) errs.push(`${nm}: needs key ${k} is ignored`);
  }
  for (const rule of row.rules ?? []) {
    const w = rule.when ?? {};
    if (w.kind === 'signal') {
      if (!EVENTS.includes(w.event)) errs.push(`${nm}: event ${w.event} is never sent`);
    }
    for (const d of rule.do ?? []) {
      if (d.word === 'add' && d.to != null && d.to !== 'stored' && !COUNTERS.includes(d.to)) errs.push(`${nm}: counter ${d.to} does not exist`);
    }
  }
  return errs;
}

export function coverageReport(rows) {
  const known = new Set([...NATURE_ROWS, ...rows].map((r) => r.name));
  const seen = new Map();
  for (const r of rows) seen.set(r.name, (seen.get(r.name) ?? 0) + 1);
  const all = new Set();
  const reports = rows.map((row) => {
    const errors = [...validateRow(row), ...interpreterErrors(row)];
    const usesCustom = (row.rules ?? []).some((rule) => (rule.do ?? []).some((d) => d.word === 'custom'));
    const unknownKinds = [...new Set(kindsOf(row).filter((k) => !known.has(k)))].sort();
    unknownKinds.forEach((k) => all.add(k));
    return { name: row.name, guild: row.guild ?? null, errors, usesCustom, unknownKinds, covered: errors.length === 0 && !usesCustom && unknownKinds.length === 0 };
  });
  return {
    rows: reports,
    unknownKinds: [...all].sort(),
    duplicates: [...seen].filter(([, n]) => n > 1).map(([k]) => k).sort(),
    covered: reports.filter((r) => r.covered).length,
    total: reports.length,
  };
}

export function renderCoverage(report) {
  const lines = ['| Guild | Building | Covered | Problems |', '|---|---|---|---|'];
  for (const r of report.rows) {
    const probs = [...r.errors, ...(r.usesCustom ? ['uses custom'] : []), ...r.unknownKinds.map((k) => `unknown kind ${k}`)];
    lines.push(`| ${r.guild ?? '-'} | ${r.name} | ${r.covered ? 'yes' : 'no'} | ${probs.join('; ').replace(/\|/g, '/')} |`);
  }
  lines.push('', `Covered ${report.covered} of ${report.total}. Unknown kinds: ${report.unknownKinds.join(', ') || 'none'}. Duplicates: ${report.duplicates.join(', ') || 'none'}.`);
  return lines.join('\n');
}
