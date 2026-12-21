// Experiment-local tracing (observe only; engine untouched). Same hooks as controls.mjs (report 3), plus pending births.
// Hooks: stats.maxWaves setter fires once at the end of every runWaves call; events array push records event order.
export function snap(s) {
  return {
    season: s.season, vitality: s.vitality, energy: s.energy, placements: s.placementsThisSeason,
    trees: s.trees.map((t) => ({ id: t.id, name: t.genome.name, x: t.x, y: t.y, age: t.age, lifespan: t.genome.lifespan, cooldown: t.cooldown, countdown: [...t.countdown] })),
    snags: [...s.cells.values()].filter((c) => c.snag).map((c) => ({ x: c.x, y: c.y, blight: c.snag.blight, fromId: c.snag.fromId })),
    store: s.store.map((it) => ({ id: it.id, bornSeason: it.bornSeason, name: it.genome.name })),
    soil: [...s.cells.values()].map((c) => c.soil).join(','),
  };
}

export function instrument(s, caseId) {
  const tr = { case: caseId, runs: [], events: [], marks: [] };
  let scope = 'setup', runInScope = 0, lastLen = 0, vBefore = s.vitality, before = snap(s);
  const ids = new Map();
  const wrap = (a) => { const push = a.push.bind(a); a.push = (...x) => { for (const e of x) tr.events.push({ seq: tr.events.length, scope, season: s.season, type: e.type, sourceId: e.sourceId, affectedId: e.affectedId, cell: e.cell, origin: e.origin, _by: e.by }); return push(...x); }; return a; };
  let evArr = wrap(s.events);
  Object.defineProperty(s, 'events', { get: () => evArr, set: (a) => { evArr = wrap(a); }, enumerable: true, configurable: true });
  let mw = s.stats.maxWaves;
  Object.defineProperty(s.stats, 'maxWaves', { get: () => mw, set: (v) => { mw = v; onRunEnd(); }, enumerable: true, configurable: true });
  function onRunEnd() {
    const entries = s.chainLog.slice(lastLen); lastLen = s.chainLog.length;
    const label = runInScope ? `${scope}#${runInScope + 1}` : scope; runInScope++;
    const runId = `${caseId}:s${before.season}:${label}`;
    for (const e of entries) ids.set(e, `${runId}:w${e.wave}:t${e.listenerId}:r${e.rule}`);
    const startTrees = new Map(before.trees.map((t) => [`${t.x},${t.y}`, t.id]));
    const after = snap(s);
    tr.runs.push({ id: runId, scope: label, vitalityBefore: vBefore, vitalityAfter: s.vitality, before, after,
      pendingBirths: s.born.map((b) => ({ parent: b.parent.id, partner: b.partner.id, child: b.child.name, childLifespan: b.child.lifespan })),
      fires: entries.map((e) => ({ id: ids.get(e), wave: e.wave, tree: e.listenerId, name: e.name, rule: e.rule, trigger: e.event, origin: e.origin,
        targets: e.targets.map((c) => ({ cell: c, treeAtRunStart: startTrees.get(c) ?? null })), fizzled: e.fizzled,
        base: e.base, absorbed: e.absorbed ?? 0, own: e.own, value: e.value, wakers: e.wakers.map((w) => ids.get(w) ?? 'unknown') })) });
    for (const ev of tr.events) if ('_by' in ev) { ev.byFire = ev._by ? ids.get(ev._by) ?? 'unknown' : null; delete ev._by; }
    vBefore = s.vitality; before = after;
  }
  return {
    tr,
    scope(name) { scope = name; runInScope = 0; vBefore = s.vitality; before = snap(s); },
    mark(name, extra = {}) { tr.marks.push({ at: name, state: snap(s), ...extra }); },
    close() { for (const ev of tr.events) if ('_by' in ev) { ev.byFire = ev._by ? 'outside run' : null; delete ev._by; } return tr; },
  };
}
