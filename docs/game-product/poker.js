/* Genre Poker engine: pure, no DOM. Needs data.js (G, MIX, FAMILY). Global PK. */
const PK = (() => {
  const HANDS = [
    { id: "pair", name: "Pair", mult: 2, chips: 10 },
    { id: "era", name: "Era", mult: 2, chips: 10 },
    { id: "verb", name: "Same Verb", mult: 3, chips: 30 },
    { id: "doom", name: "Same Doom", mult: 3, chips: 30 },
    { id: "family", name: "Family", mult: 4, chips: 40 },
    { id: "bridge", name: "Bridge", mult: 5, chips: 50 },
    { id: "flush", name: "Typical Flush", mult: 6, chips: 60 },
  ];
  const H = Object.fromEntries(HANDS.map(h => [h.id, h]));
  const RULES = [
    { id: "zeroGenre", text: g => `${G[g].n} cards score 0` },
    { id: "before2010", text: () => "Only games before 2010 score" },
    { id: "noEra", text: () => "Era hands are off" },
  ];
  const TARGETS = [600, 1200, 2000]; // ponytail: set from a best-play sim (no call ~575, right calls ~1150 per play); retune after owner play

  const isTypical = k => !(k in MIX);
  const genres = k => (isTypical(k) ? [k] : MIX[k].p);
  const year = k => (isTypical(k) ? G[k].y : MIX[k].y);
  const name = k => (isTypical(k) ? G[k].g : MIX[k].n);
  const info = k => (isTypical(k) ? G[k].info : MIX[k].info);
  const deck = () => [...Object.keys(G).filter(k => G[k].info), ...Object.keys(MIX).filter(k => MIX[k].info)];
  function words(k) {
    const g = isTypical(k) ? G[k] : MIX[k], i = info(k) || {};
    // ponytail: flatten text, JSON brackets of the why array look like [[ and broke parsing
    const txt = [g.t, i.loop, ...[i.why || []].flat(2)].filter(x => typeof x === "string").join(" ");
    return [...new Set([...txt.matchAll(/\[\[([^\]]+)\]\]/g)].map(m => m[1].toLowerCase()))];
  }
  function chips(k, rule) {
    if (rule && rule.id === "zeroGenre" && genres(k).includes(rule.genre)) return 0;
    if (rule && rule.id === "before2010" && year(k) >= 2010) return 0;
    return 10 + 5 * words(k).length;
  }
  const verbs = k => new Set(genres(k).map(g => FAMILY[g].verb));
  const dooms = k => new Set(genres(k).map(g => FAMILY[g].doom));
  const sum = (ks, rule) => ks.reduce((n, k) => n + chips(k, rule), 0);
  // a scored hand adds its base chips once, but only if some card still scores (a blind can zero them all)
  const handChips = (p, rule) => { const c = sum(p.cards, rule); return c > 0 ? c + H[p.id].chips : 0; };
  const gname = g => G[g].n;

  // group cards by a key list; return the biggest group (ties: first seen)
  function biggest(keys, of) {
    const m = new Map();
    keys.forEach(k => of(k).forEach(v => m.set(v, [...(m.get(v) || []), k])));
    let best = null;
    for (const [v, ks] of m) if (!best || ks.length > best[1].length) best = [v, ks];
    return best;
  }
  function perms(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  }
  function subsets(a, min) {
    const out = [];
    for (let m = 1; m < 1 << a.length; m++) { const s = a.filter((_, i) => m & (1 << i)); if (s.length >= min) out.push(s); }
    return out;
  }
  // chain of genre names if the ordered mixes form A+B, B+C, C+D
  function chain(order) {
    const sets = order.map(genres);
    for (let i = 0; i + 1 < sets.length; i++) if (sets[i].filter(g => sets[i + 1].includes(g)).length !== 1) return null;
    const all = new Set(sets.flat());
    if (all.size !== order.length + 1) return null;
    const seq = [sets[0].find(g => !sets[1].includes(g))];
    for (let i = 0; i + 1 < sets.length; i++) seq.push(sets[i].find(g => sets[i + 1].includes(g)));
    seq.push(sets[sets.length - 1].find(g => !sets[sets.length - 2].includes(g)));
    return seq;
  }

  function detect(keys, rule) {
    const out = [], add = (id, cards, link, key) => out.push({ id, mult: H[id].mult, cards, link, key });
    const byGenre = biggest(keys, genres);
    if (byGenre && byGenre[1].length >= 2) {
      const two = [...byGenre[1]].sort((a, b) => chips(b, rule) - chips(a, rule)).slice(0, 2);
      add("pair", two, gname(byGenre[0]), byGenre[0]);
    }
    if (!(rule && rule.id === "noEra")) {
      const ys = [...keys].sort((a, b) => year(a) - year(b));
      let bestEra = null;
      for (let i = 0; i < ys.length; i++) for (let j = i + 2; j < ys.length; j++)
        if (year(ys[j]) - year(ys[i]) <= 5 && (!bestEra || j - i + 1 > bestEra.length)) bestEra = ys.slice(i, j + 1);
      if (bestEra) {
        const a = year(bestEra[0]), b = year(bestEra[bestEra.length - 1]);
        add("era", bestEra, a === b ? `${a}` : `${a} to ${b}`, [a, b]);
      }
    }
    const v = biggest(keys, k => [...verbs(k)]);
    if (v && v[1].length >= 3) add("verb", v[1], v[0], v[0]);
    const d = biggest(keys, k => [...dooms(k)]);
    if (d && d[1].length >= 3) add("doom", d[1], d[0], d[0]);
    if (byGenre && byGenre[1].length >= 3) add("family", byGenre[1], gname(byGenre[0]), byGenre[0]);
    const mixes = keys.filter(k => !isTypical(k));
    let br = null;
    for (const s of subsets(mixes, 3)) {
      if (br && s.length <= br.cards.length) continue;
      for (const p of perms(s)) { const c = chain(p); if (c) { br = { cards: p, seq: c }; break; } }
    }
    if (br) add("bridge", br.cards, br.seq.map(gname).join(", "), br.seq);
    let fl = null;
    for (const t of keys.filter(isTypical)) {
      const ms = mixes.filter(m => MIX[m].p.includes(t));
      if (ms.length >= 2 && (!fl || ms.length > fl.ms.length)) fl = { t, ms: ms.slice(0, 3) };
    }
    if (fl) add("flush", [fl.t, ...fl.ms], `${name(fl.t)} and ${gname(fl.t)} mixes`, fl.t);
    return out;
  }
  function best(keys, rule) {
    let b = null;
    for (const p of detect(keys, rule))
      if (!b || p.mult > b.mult || (p.mult === b.mult && p.cards.length >= b.cards.length)) b = p;
    return b;
  }
  function score(keys, call, rule) {
    const real = best(keys, rule);
    if (call) {
      const hit = detect(keys, rule).find(p => p.id === call);
      if (hit) { const c = handChips(hit, rule); return { pattern: hit, scored: hit.cards, called: "right", chips: c, mult: hit.mult, total: c * hit.mult * 2 }; }
      const c = sum(keys, rule);
      return { pattern: real, scored: [...keys], called: "wrong", chips: c, mult: 1, total: c };
    }
    if (!real) { const c = sum(keys, rule); return { pattern: null, scored: [...keys], called: "none", chips: c, mult: 1, total: c }; }
    const c = handChips(real, rule);
    return { pattern: real, scored: real.cards, called: "none", chips: c, mult: real.mult, total: c * real.mult };
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const draw = s => { while (s.hand.length < 8 && s.pile.length) s.hand.push(s.pile.pop()); };
  function startRound(s) {
    const r = rng(s.seed * 31 + s.round);
    Object.assign(s, { target: TARGETS[s.round - 1], plays: 4, discards: 3, score: 0, hand: [], pile: shuffle(deck(), r), rule: null, phase: "play" });
    if (s.round === 3) {
      const rule = { id: RULES[Math.floor(r() * RULES.length)].id };
      if (rule.id === "zeroGenre") { const gs = Object.keys(G); rule.genre = gs[Math.floor(r() * gs.length)]; }
      s.rule = rule;
    }
    draw(s);
  }
  function newRun(seed) {
    const s = { seed, round: 1, found: [], calls: { right: 0, total: 0 } };
    startRound(s);
    return s;
  }
  const okSel = (s, sel) => s.phase === "play" && sel.length >= 1 && sel.length <= 5 && new Set(sel).size === sel.length && sel.every(k => s.hand.includes(k));
  const take = (s, sel) => { s.hand = s.hand.filter(k => !sel.includes(k)); draw(s); };
  function discard(s, sel) {
    if (!okSel(s, sel) || s.discards <= 0) return false;
    s.discards--; take(s, sel); return true;
  }
  function play(s, sel, call) {
    if (!okSel(s, sel) || s.plays <= 0) return false;
    const res = score(sel, call || null, s.rule);
    s.plays--; s.score += res.total; take(s, sel);
    if (res.pattern && !s.found.includes(res.pattern.id)) s.found.push(res.pattern.id);
    if (call) { s.calls.total++; if (res.called === "right") s.calls.right++; }
    if (s.score >= s.target) s.phase = "won";
    else if (s.plays === 0) s.phase = "over";
    return res;
  }
  function nextRound(s) {
    if (s.phase !== "won") return false;
    if (s.round >= 3) { s.phase = "done"; return true; }
    s.round++; startRound(s); return true;
  }
  // why a pattern fired: one plain sentence and a short tag per scoring card
  const list = a => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  const famGenre = (k, kind, fam) => genres(k).find(g => FAMILY[g][kind] === fam);
  function explain(p) {
    if (!p) return { text: "These cards share nothing, so each scores its own chips.", tags: {} };
    const tags = {}, ns = p.cards.map(name);
    if (p.id === "pair" || p.id === "family") {
      p.cards.forEach(k => (tags[k] = gname(p.key)));
      return { text: p.id === "pair" ? `${list(ns)} are both ${gname(p.key)} games.` : `All ${ns.length} are ${gname(p.key)} games: ${list(ns)}.`, tags };
    }
    if (p.id === "era") {
      p.cards.forEach(k => (tags[k] = String(year(k))));
      const [a, b] = p.key;
      return { text: a === b ? `All ${ns.length} came out in ${a}.` : `All ${ns.length} came out within 5 years: ${a} to ${b}.`, tags };
    }
    if (p.id === "verb" || p.id === "doom") {
      const kind = p.id, gs = p.cards.map(k => famGenre(k, kind, p.key));
      p.cards.forEach((k, i) => (tags[k] = `${gname(gs[i])}: ${p.key}`));
      const what = kind === "verb" ? "share that kind of action" : "make you lose the same way";
      return { text: `All ${ns.length} are ${p.key} games: ${list([...new Set(gs)].map(gname))} ${what}.`, tags };
    }
    if (p.id === "bridge") {
      p.cards.forEach(k => (tags[k] = genres(k).map(gname).join(" + ")));
      return { text: `Each mix shares one genre with the next: ${p.key.map(gname).join(", ")}.`, tags };
    }
    // flush
    const [t, ...ms] = p.cards;
    tags[t] = "Typical " + gname(p.key);
    ms.forEach(m => (tags[m] = [p.key, ...genres(m).filter(g => g !== p.key)].map(gname).join(" + ")));
    return { text: `${name(t)} is the typical ${gname(p.key)} game. ${list(ms.map(name))} ${ms.length > 2 ? "all" : ms.length > 1 ? "both" : ""} mix in ${gname(p.key)}.`.replace("  ", " "), tags };
  }
  const ruleText = rule => (rule ? RULES.find(r => r.id === rule.id).text(rule.genre) : "");

  return { HANDS, RULES, deck, isTypical, genres, year, name, words, chips, verbs, dooms, detect, best, score, rng, newRun, discard, play, nextRound, ruleText, explain };
})();
