// 1B causal map from SAVED data only (out/census/rows.json, out/fixtures/traces.json). No enumeration, no engine runs.
// Paced by pacer.mjs (50% of one logical processor). Writes evidence/ (tracked): families.json, edges.json, checks.json, manifest.json.
// Run: node analyze.mjs   (from this folder)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { StringDecoder } from 'node:string_decoder';
import { makePacer } from './pacer.mjs';

const pacer = makePacer();
const tick = () => pacer.tick();
const ROWS = 'out/census/rows.json', TRACES = 'out/fixtures/traces.json', OUT = 'evidence-v3';

// ---- Paced streaming read of a top-level JSON array (one object at a time, 64 KB chunks) ----
async function* readArray(file) {
  const fd = await fs.promises.open(file, 'r');
  const buf = Buffer.alloc(65536);
  const dec = new StringDecoder('utf8');
  let depth = 0, inStr = false, esc = false, cur = '';
  for (;;) {
    const { bytesRead } = await fd.read(buf, 0, buf.length, null);
    if (!bytesRead) break;
    const text = dec.write(buf.subarray(0, bytesRead)); // keeps multibyte chars split across chunks
    let start = depth >= 2 ? 0 : -1;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{' || ch === '[') { depth++; if (depth === 2) start = i; }
      else if (ch === '}' || ch === ']') {
        depth--;
        if (depth === 1) { yield JSON.parse(cur + text.slice(start, i + 1)); cur = ''; start = -1; }
      }
    }
    if (depth >= 2) cur += text.slice(start === -1 ? 0 : start);
    await tick();
  }
  await fd.close();
}

async function sha(f) { // paced: 64 KB per step
  const h = crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(f, { highWaterMark: 65536 })) { h.update(chunk); await tick(); }
  return h.digest('hex');
}
const showReach = (r) => (r.roots ? 'roots' : `range ${r.range}${r.shape ? ' ' + r.shape : ''}`);
const opOf = (d) => (d.verb === 'add' ? (d.to === 'soil' ? 'add-soil' : typeof d.amount === 'object' ? 'add-age' : 'add')
  : d.verb === 'change' ? d.op : d.verb === 'modify' ? 'timer' : d.verb);

// ---- 1. Load rows, reconcile, choose included set ----
const rows = [];
let idx = 0;
const status = {}, keyHash = crypto.createHash('sha256');
for await (const r of readArray(ROWS)) {
  status[r.status] = (status[r.status] ?? 0) + 1;
  keyHash.update(r.key + '\n');
  const soilWriter = r.s.do.some((d) => d.to === 'soil');
  rows.push({ i: idx++, key: r.key, status: r.status, reason: r.reason, s: r.s, included: r.status === 'valid' && !soilWriter, soilWriter });
  if (idx % 500 === 0) await tick();
}
const included = rows.filter((r) => r.included);

// ---- 2. Families: collapse amount values, every N value and mature value; keep everything else ----
const families = new Map();
for (const r of included) {
  const s = r.s;
  const trig = s.when.every ? 'every' : s.when.always ? 'always' : `on ${s.when.on}`;
  const f = { trigger: trig, condition: s.condition ? 'self age at least L' : null, reach: showReach(s.reach), kind: s.kind,
    filter: s.filter?.tags.join('+') ?? null, select: s.select ? `pick ${s.select.pick} by ${s.select.by}` : null, ops: s.do.map(opOf).join(' + ') };
  const k = Object.values(f).join('|');
  if (!families.has(k)) families.set(k, { id: `F${families.size + 1}`, ...f, collapsed: { every: new Set(), mature: new Set(), amount: new Set() }, members: [] });
  const fam = families.get(k);
  fam.members.push(r.i);
  if (s.when.every) fam.collapsed.every.add(s.when.every);
  if (s.condition) fam.collapsed.mature.add(s.condition[0].reaches);
  for (const d of s.do) if (d.amount !== undefined && typeof d.amount !== 'object') fam.collapsed.amount.add(d.amount);
  r.family = fam.id;
  if (r.i % 500 === 0) await tick();
}
const famList = [...families.values()];

// ---- 3. Ports (grouped joins): families connect through ports, never pairwise ----
// Evidence at port level comes from the saved fixtures; each family-level link is inferred from the rule.
const PORTS = {
  'E:planted': { label: ['event', 'spatial'], entry: 'player P1 plant', witnessed: ['F2a'] },
  'E:death': { label: ['event', 'spatial'], entry: 'world W2 age death, blight spread (end run)', witnessed: ['F1a', 'F1c'] },
  'E:remove': { label: ['event', 'spatial'], entry: null, witnessed: ['F1c'] },
  'E:activate': { label: ['event'], entry: null, witnessed: ['F1c', 'F2a', 'F2c', 'F6b'] },
  'E:birth': { label: ['event', 'spatial'], entry: 'world W6 board breeding (end run)', witnessed: ['F5a', 'F5c'] },
  'T:season': { label: ['temporal'], entry: 'season end countdown', witnessed: ['F3a', 'F3c'] },
  'S:snag': { label: ['state', 'spatial'], entry: 'any tree death', witnessed: ['F1a', 'F1b'] },
  'S:freeCell': { label: ['state'], entry: 'empty cells at start', witnessed: ['F1a (after season)'] },
  'S:card': { label: ['state'], entry: 'fresh hand W11', witnessed: ['F5a (hand only; store unverified)'] },
  'S:timer': { label: ['temporal', 'spatial'], entry: null, witnessed: ['F3a', 'F3b'] },
  'S:mult': { label: ['scoring', 'spatial'], entry: 'scalar soil term (fixed 0 here)', witnessed: ['F4a', 'F4b', 'F4c'] },
  'V:root': { label: ['scoring'], entry: null, witnessed: ['F1a', 'F2c', 'F4c'] },
  // Static score RULE only: who receives a share depends on the actual in-run callers (observed graph: evidence-v3/returns.json).
  'R:callers': { label: ['scoring'], entry: null, witnessed: ['C1', 'C2', 'C4 (waker IDs logged)'] },
};
const edges = [];
const edge = (from, to, label, cond, ref) => edges.push({ from, to, label, cond, evidence: 'inferred', ref });

for (const f of famList) {
  const ops = f.ops.split(' + ');
  const snag = f.kind === 'snags';
  const fired = f.trigger !== 'always';
  // Incoming
  if (f.trigger === 'every') {
    edge('T:season', f.id, ['temporal'], 'countdown reaches 0 at season end; awake; age at least mature', 'season.js:32-36');
    edge('E:activate', f.id, ['event'], 'this tree is the activation target (by ID); awake, mature; once per scope', 'waves.js:37-39');
    edge('S:timer', f.id, ['temporal', 'spatial'], 'inside a modify timer aura; N clamps at 1 (every 1 unaffected by -1)', 'rules.js:10-14');
  } else if (f.trigger === 'on activate') {
    edge('E:activate', f.id, ['event'], 'this tree is the activation target (by ID); effect reach applies after waking', 'waves.js:39, 118');
  } else if (f.trigger.startsWith('on ')) {
    const ev = f.trigger.slice(3);
    edge(`E:${ev}`, f.id, PORTS[`E:${ev}`].label, `event cell within ${f.reach}${f.reach === 'roots' ? ' (hears at distance 1 only)' : ''}${ev === 'planted' ? '; not its own planting' : ''}`, 'waves.js:24-27, 40');
  }
  if (snag) edge('S:snag', f.id, ['state', 'spatial'], `a snag within ${f.reach} (any snag; extra tags ignored)`, 'rules.js:44-45');
  if (fired) edge('S:mult', f.id, ['scoring', 'spatial'], 'inside a boost aura: own multiplier scales base and absorbed value', 'waves.js:92');
  // Outgoing
  const out = new Set();
  for (const op of ops) {
    if (op === 'add') { edge(f.id, 'V:root', ['scoring'], 'fixed base per target, returned up the waker chain', 'waves.js:148-150, 89-96'); out.add('productive'); }
    if (op === 'add-age') {
      if (snag) edge(f.id, 'V:root', ['scoring'], 'base 0: snag cells have no tree age (redundant step)', 'waves.js:56-58');
      else { edge(f.id, 'V:root', ['scoring'], 'target age x 10 per target', 'waves.js:56-58'); out.add('productive'); }
    }
    if (op === 'boost') { edge(f.id, 'S:mult', ['scoring', 'spatial'], `living trees within ${f.reach}${f.filter ? ' tagged ' + f.filter : ''}`, 'rules.js:31-36'); out.add('amplifying'); }
    if (op === 'timer') { edge(f.id, 'S:timer', ['temporal', 'spatial'], `every rules of trees within ${f.reach}`, 'rules.js:10-14'); out.add('regulating'); }
    if (op === 'activate') { edge(f.id, 'E:activate', ['event'], `living trees within ${f.reach}${f.filter ? ' tagged ' + f.filter : ''}, not itself`, 'waves.js:152-153'); out.add('connecting'); }
    if (op === 'remove' && !snag) {
      edge(f.id, 'E:death', ['event', 'spatial'], 'at the removed tree cell', 'waves.js:154-155');
      edge(f.id, 'S:snag', ['state'], 'young target (age below lifespan - 2) leaves a blight snag', 'season.js:9-18');
      out.add('connecting'); out.add('preparing');
    }
    if (op === 'remove' && snag) {
      edge(f.id, 'E:remove', ['event', 'spatial'], 'at the cleared cell', 'waves.js:156');
      edge(f.id, 'S:freeCell', ['state'], 'cell plantable again', 'board.js canPlace');
      out.add('connecting'); out.add('preparing');
    }
    if (op === 'create child') {
      edge(f.id, 'E:birth', ['event', 'spatial'], 'at the partner cell; both parents -1 lifespan', 'waves.js:157-162');
      edge(f.id, 'S:card', ['state', 'temporal'], 'hand (single mode) or store, usable next season (multi mode)', 'season.js:108-111; economy.js:33-36');
      out.add('connecting'); out.add('preparing');
    }
  }
  f.roles = [...out];
  if (f.trigger.startsWith('on ') || f.trigger === 'every') edges.push({ from: f.id, to: 'R:callers', label: ['scoring'], evidence: 'rule',
    cond: 'value (base + absorbed) x own x m is split equally among the m distinct callers that woke THIS fire in the same run and wave batch; root credit only when no in-run caller exists. Static rule: does not say who the callers are', ref: 'waves.js:89-96', backward: true });
  await tick();
}
// World and player entry points.
edge('S:freeCell', 'P1', ['state'], 'player plants on an empty cell', 'economy.js:64-86');
edge('S:card', 'P1', ['state'], 'card in hand, or store card born an earlier season', 'economy.js:57-61');
edge('P1', 'E:planted', ['event', 'spatial'], 'planted at the chosen cell', 'economy.js:15; season.js:76');
edge('W2', 'E:death', ['event', 'temporal'], 'age reaches lifespan (end run, no waker)', 'season.js:44, 96');
edge('W2', 'S:snag', ['state'], 'clean snag', 'season.js:15');
edge('W4', 'E:death', ['event', 'temporal'], 'blight spread to kin in range 1 (end run)', 'season.js:45-58, 96');
edge('W6', 'E:birth', ['event', 'temporal'], 'ready adjacent pair; no lifespan cost', 'boardbreed.js:11-33');
edge('W6', 'S:card', ['state'], 'child card', 'season.js:108; economy.js:33-36');
for (const e of edges) { const p = PORTS[e.from] ?? PORTS[e.to]; if (p?.witnessed.length) e.portWitnessed = p.witnessed; }

// ---- 4. Per-family connection counts, blockers, reachability ----
const famById = new Map(famList.map((f) => [f.id, f]));
const producers = new Map(), consumers = new Map();
for (const e of edges) {
  if (e.backward) continue;
  if (famById.has(e.from)) (producers.get(e.to) ?? producers.set(e.to, new Set()).get(e.to)).add(e.from);
  if (famById.has(e.to)) (consumers.get(e.from) ?? consumers.set(e.from, new Set()).get(e.from)).add(e.to);
}
const inBy = new Map(), outBy = new Map();
for (const e of edges) { if (e.backward) continue; (inBy.get(e.to) ?? inBy.set(e.to, []).get(e.to)).push(e); (outBy.get(e.from) ?? outBy.set(e.from, []).get(e.from)).push(e); }
// Possible trigger path, per tag-availability assumption. NOT a legal sequence and NOT the intended effect:
// those need a board, roster, timing and selection (see report section on levels of evidence).
// generated: every tree is a generated candidate (GENOME_DEFAULTS tags = broadleaf only).
// roster: reaction presets also present (conifer: Yew, Hawthorn; flowering: Linden, Rowan, Elder).
// breeding: bred children (tags from either parent, or one mutation step) - same tag set as roster, any combination.
const SCOPES = ['generated', 'roster', 'breeding'];
const tagOk = (tag, scope) => !tag || tag === 'broadleaf' || scope !== 'generated';
const activatorsFor = { generated: famList.some((f) => f.ops.includes('activate') && tagOk(f.filter, 'generated')) };
function scopeOf(f, scope) {
  const why = [];
  if (f.trigger === 'on activate' && scope === 'generated' && !activatorsFor.generated) why.push('no activator can target a broadleaf listener');
  if (f.kind === 'trees' && !tagOk(f.filter, scope)) why.push(`no ${f.filter} target exists (generated trees are broadleaf only)`);
  if (f.ops.includes('create child') && f.kind === 'snags') why.push('snags cannot be bred');
  return why.length ? `blocked: ${why.join('; ')}` : 'possible trigger path';
}
for (const f of famList) {
  const ins = new Set((inBy.get(f.id) ?? []).map((e) => e.from));
  const outs = new Set((outBy.get(f.id) ?? []).map((e) => e.to));
  const linked = new Set();
  for (const p of ins) for (const g of producers.get(p) ?? []) linked.add(g);
  for (const p of outs) for (const g of consumers.get(p) ?? []) linked.add(g);
  linked.delete(f.id);
  f.incoming = [...ins]; f.outgoing = [...outs]; f.candidateLinks = linked.size; // port sharing only; tags, reach and timing unchecked
  f.scope = Object.fromEntries(SCOPES.map((s) => [s, scopeOf(f, s)]));
  const b = [];
  if (f.filter && f.filter !== 'broadleaf') b.push(`targets tagged ${f.filter}: no generated candidate carries it (all broadleaf); roster or bred trees needed`);
  if (f.trigger === 'on activate') b.push('needs an activator whose reach and filter cover this tree');
  if (f.trigger === 'on remove') b.push('needs a snag clearer firing within reach');
  if (f.trigger === 'on birth') b.push('needs a breeding pair or a create child tree within reach');
  if (f.kind === 'snags') b.push('needs a snag within reach; snags persist only until cleared');
  if (f.condition) b.push('silent until its own age reaches L');
  if (f.ops.includes('timer')) b.push('no effect on every 1 targets (minimum 1)');
  if (f.ops.includes('create child')) b.push('needs a living partner in reach; costs both parents 1 lifespan');
  if (f.reach === 'roots') b.push('hears only at distance 1; acts on the whole living network');
  if (f.kind === 'snags' && f.ops.includes('add-age')) b.push('age read on a snag is 0: add step is redundant (see redundancy check)');
  f.blockers = b;
  await tick();
}

// ---- 5. Checks ----
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
ok('raw rows', rows.length === 52920, rows.length);
ok('status totals', status.valid === 17838 && status.unsupported === 33570 && status.inert === 1512 && !status.invalid, status);
ok('unique keys', new Set(rows.map((r) => r.key)).size === rows.length, 'all keys distinct');
ok('valid soil writers excluded', rows.filter((r) => r.status === 'valid' && r.soilWriter).length === 378, rows.filter((r) => r.status === 'valid' && r.soilWriter).length);
ok('included count', included.length === 17460, included.length);
const memberCount = famList.reduce((n, f) => n + f.members.length, 0), memberSet = new Set(famList.flatMap((f) => f.members));
ok('membership covers each included key once', memberCount === 17460 && memberSet.size === 17460, { memberCount, unique: memberSet.size });
const nodeIds = new Set([...famById.keys(), ...Object.keys(PORTS), 'P1', 'W2', 'W4', 'W6']);
const badRefs = edges.filter((e) => !nodeIds.has(e.from) || !nodeIds.has(e.to));
ok('edge references resolve', badRefs.length === 0, badRefs.length);
// Codex table: when form x target kind.
const codex = { every: [6720, 1008], 'on planted': [1680, 252], 'on death': [1680, 252], 'on remove': [1680, 252], 'on activate': [1680, 252], 'on birth': [1680, 252], always: [72, 0] };
const grid = {};
for (const r of included) {
  const t = r.s.when.every ? 'every' : r.s.when.always ? 'always' : `on ${r.s.when.on}`;
  grid[t] ??= [0, 0]; grid[t][r.s.kind === 'snags' ? 1 : 0]++;
}
ok('trigger x target kind matches Codex table', Object.entries(codex).every(([k, v]) => grid[k]?.[0] === v[0] && grid[k]?.[1] === v[1]), grid);
const act = {};
for (const r of included) if (r.s.when.on === 'activate') { const k = r.s.do.map(opOf).join(' + '); act[k] = (act[k] ?? 0) + 1; }
ok('on activate effect groups (Codex: add 984, remove+add 408, remove 204, activate 168, create child 168)',
  (act.add ?? 0) + (act['add-age'] ?? 0) === 984 && (act['remove + add'] ?? 0) + (act['remove + add-age'] ?? 0) === 408 && act.remove === 204 && act.activate === 168 && act['create child'] === 168, act);
// Redundant step: snag remove + add-age vs snag remove-only, all other fields equal.
const strip = (s) => JSON.stringify({ ...s, do: s.do.filter((d) => !(d.verb === 'add' && typeof d.amount === 'object')) });
const removeOnly = new Map(included.filter((r) => r.s.kind === 'snags' && r.s.do.length === 1 && r.s.do[0].op === 'remove').map((r) => [strip(r.s), r.i]));
const ageSnag = included.filter((r) => r.s.kind === 'snags' && r.s.do.some((d) => d.verb === 'add' && typeof d.amount === 'object'));
const matched = ageSnag.filter((r) => removeOnly.has(strip(r.s)));
ok('snag remove + age add: 324, each matches one remove-only sentence', ageSnag.length === 324 && matched.length === 324, { ageSnag: ageSnag.length, matched: matched.length });
const redundancy = matched.map((r) => [r.i, removeOnly.get(strip(r.s))]);
await tick();

// Trace checks (saved fixtures): root credit once, static soil.
const traces = JSON.parse(fs.readFileSync(TRACES, 'utf8'));
const traceChecks = [];
for (const t of traces) for (const s of t.log) {
  const roots = s.fired.filter((e) => e.wakers === 0).reduce((n, e) => n + (e.value ?? 0), 0);
  traceChecks.push({ id: t.id, season: s.season, gained: s.gained, rootCredit: roots, ok: Math.abs(roots - s.gained) < 1e-9 });
}
ok('root credit sums equal season gain (19 traces)', traceChecks.every((c) => c.ok), traceChecks.filter((c) => !c.ok));
ok('static soil in all traces', traces.every((t) => t.soilOk), traces.filter((t) => !t.soilOk).map((t) => t.id));
ok('old traces (F1-F7) carry waker IDs', false, 'NO: report-1 traces store waker counts only; per-waker shares are checked on the new C traces (verify.mjs)');
const blockedByScope = Object.fromEntries(SCOPES.map((s) => [s, famList.filter((f) => f.scope[s] !== 'possible trigger path').length]));
await tick();

// ---- 6. Write evidence ----
fs.mkdirSync(OUT, { recursive: true });
const famOut = famList.map((f) => ({ id: f.id, trigger: f.trigger, condition: f.condition, reach: f.reach, kind: f.kind, filter: f.filter, select: f.select, ops: f.ops,
  collapsed: { every: [...f.collapsed.every].sort(), mature: [...f.collapsed.mature].sort(), amount: [...f.collapsed.amount].sort((a, b) => a - b) },
  roles: f.roles, incoming: f.incoming, outgoing: f.outgoing, candidateLinks: f.candidateLinks, scope: f.scope, blockers: f.blockers,
  size: f.members.length, members: f.members }));
const write = (n, o) => { const p = `${OUT}/${n}`; fs.writeFileSync(`${p}.tmp`, JSON.stringify(o, null, n === 'checks.json' || n === 'manifest.json' ? 1 : 0)); fs.renameSync(`${p}.tmp`, p); };
write('families.json', { note: 'members are row indices in out/census/rows.json = enumerate() order (tree-generation/lib.mjs BOUNDS)', families: famOut });
write('edges.json', { ports: PORTS, edges, redundancy: { note: '[snag remove + age add index, remove-only twin index]', pairs: redundancy } });
write('checks.json', { checks, traceChecks, blockedByScope, onActivateGroups: act, triggerByKind: grid });
const srcHashes = {};
for (const n of ['vocab', 'rules', 'waves', 'season', 'boardbreed', 'economy', 'presets', 'reach', 'breed', 'board', 'soil', 'config']) srcHashes[`${n}.js`] = (await sha(`../../../src/${n}.js`)).slice(0, 12);
const inputs = { 'out/census/rows.json': await sha(ROWS), 'out/fixtures/traces.json': await sha(TRACES), keysSha256: keyHash.digest('hex') };
const outputs = {};
for (const n of ['families.json', 'edges.json', 'checks.json']) outputs[n] = await sha(`${OUT}/${n}`);
await pacer.finish();
write('map-manifest.json', { node: process.version, inputs, outputs, src: srcHashes, command: 'node analyze.mjs', childProcesses: 'none during measured work',
  cpu: pacer.report() });
const summary = { families: famList.length, edges: edges.length, included: included.length, blockedByScope,
  roles: famList.reduce((m, f) => { for (const r of f.roles.length ? f.roles : ['none']) m[r] = (m[r] ?? 0) + 1; return m; }, {}),
  checks: checks.map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.name}`), cpu: pacer.report() };
console.log(JSON.stringify(summary, null, 1));
