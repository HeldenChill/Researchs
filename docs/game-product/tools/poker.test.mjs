import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const ROOT = new URL("../", import.meta.url);
const NAMES = "WORDS SRC_C WGROUPS SRC_GENRE G SOLO MIX COMPARE SUB GENRE_MORE GENRE_TABS PAL ICON WICON pix FAMILY PK".split(" ");

// Top-level const in a vm script stays in the script scope; export each name that exists.
function load(...files) {
  const c = vm.createContext({});
  const src = files.map(f => fs.readFileSync(new URL(f, ROOT), "utf8")).join("\n;\n");
  const exp = NAMES.map(n => `try{globalThis.${n}=${n}}catch(e){}`).join("\n");
  vm.runInContext(src + "\n;\n" + exp, c);
  return c;
}

test("FAMILY covers all genres", () => {
  const c = load("data.js");
  assert.deepEqual(Object.keys(c.FAMILY).sort(), Object.keys(c.G).sort());
  assert.deepEqual({ ...c.FAMILY.rhythm }, { verb: "Body", doom: "Collapse" });
  assert.deepEqual({ ...c.FAMILY.rpg }, { verb: "Story", doom: "Death" });
  const doomCount = Object.values(c.FAMILY).reduce((m, f) => (m[f.doom] = (m[f.doom] || 0) + 1, m), {});
  assert.deepEqual(doomCount, { Death: 7, Defeat: 5, Collapse: 4, Soft: 3 });
  assert.equal(c.MIX.hades.info.studio, "Supergiant Games");
});

export { load };

// Engine (Task 3). Arrays from the vm realm are spread before deepEqual.
const { PK } = (() => { try { return load("data.js", "poker.js"); } catch (e) { return { PK: undefined, err: e }; } })();
const ids = d => [...d].map(x => x.id);

test("chips", () => { assert.equal(PK.chips("hades"), 45); });
test("flush beats family", () => { const s = PK.score(["rogue", "hades", "intothebreach"], null); assert.equal(s.pattern.id, "flush"); assert.equal(s.mult, 6); });
test("bridge", () => { const b = PK.best(["hades", "intothebreach", "frostpunk"]); assert.equal(b.id, "bridge"); assert.equal(b.cards.length, 3); });
test("same verb only", () => { assert.deepEqual(ids(PK.detect(["platform", "rhythm", "horror"])), ["verb"]); });
test("same doom only", () => { assert.deepEqual(ids(PK.detect(["action", "imsim", "rpg"])), ["doom"]); });
test("era only", () => { assert.deepEqual(ids(PK.detect(["sim", "strat", "shoot"])), ["era"]); });
test("pair", () => { assert.equal(PK.best(["hades", "tlou"]).id, "pair"); });
test("right call doubles", () => { const k = ["hades", "tlou"], s = PK.score(k, "pair"); assert.equal(s.total, (PK.chips("hades") + PK.chips("tlou") + 10) * 2 * 2); /* Pair base 10 joins the card chips */ assert.equal(s.called, "right"); });
test("wrong call plain sum", () => { const k = ["hades", "tlou"], s = PK.score(k, "bridge"); assert.equal(s.total, PK.chips("hades") + PK.chips("tlou")); assert.equal(s.called, "wrong"); assert.equal(s.pattern.id, "pair"); });
test("lesser call", () => { const s = PK.score(["rogue", "hades", "intothebreach"], "family"); assert.equal(s.called, "right"); assert.equal(s.mult, 4); });
test("single card", () => { const s = PK.score(["hades"], "pair"); assert.equal(s.pattern, null); assert.equal(s.total, 45); });
test("blind all zero", () => { const s = PK.score(["hades", "tlou"], null, { id: "zeroGenre", genre: "action" }); assert.equal(s.total, 0); });
test("before2010", () => { assert.equal(PK.chips("hades", { id: "before2010" }), 0); assert.ok(PK.chips("portal", { id: "before2010" }) > 0); });
test("noEra", () => { assert.equal(PK.detect(["sim", "strat", "shoot"], { id: "noEra" }).length, 0); });
test("guards", () => { const s = PK.newRun(1), h = [...s.hand]; assert.equal(PK.play(s, [], null), false); assert.equal(PK.discard(s, h.slice(0, 6)), false); assert.deepEqual([...s.hand], h); });
test("run flow", () => { const s = PK.newRun(1); assert.equal(s.hand.length, 8); assert.deepEqual([s.plays, s.discards, s.target], [4, 3, 600]); /* targets x4 after hand base chips, see sim in ledger */ PK.discard(s, s.hand.slice(0, 2)); assert.equal(s.discards, 2); assert.equal(s.hand.length, 8); });
test("round 3 has rule", () => { const s = PK.newRun(1); s.round = 2; s.phase = "won"; PK.nextRound(s); assert.equal(s.round, 3); assert.ok(s.rule); assert.equal(s.target, 2000); });

// Explain (why a hand fired): one sentence plus a tag per scoring card
test("explain flush", () => {
  const p = PK.best(["rogue", "hades", "intothebreach"]), e = PK.explain(p);
  assert.equal(p.key, "rogue");
  assert.equal(e.text, "The Binding of Isaac: Rebirth is the typical Roguelike game. Hades and Into the Breach both mix in Roguelike.");
  assert.equal(e.tags.rogue, "Typical Roguelike");
  assert.equal(e.tags.hades, "Roguelike + Action");
});
test("explain pair", () => {
  const e = PK.explain(PK.best(["hades", "tlou"]));
  assert.equal(e.text, "Hades and The Last of Us are both Action games.");
  assert.equal(e.tags.tlou, "Action");
});
test("explain verb", () => {
  const p = PK.best(["platform", "rhythm", "horror"]), e = PK.explain(p);
  assert.equal(p.key, "Body");
  assert.equal(e.text, "All 3 are Body games: Platformer, Rhythm and Horror share that kind of action.");
  assert.equal(e.tags.horror, "Horror: Body");
});
test("explain bridge", () => {
  const e = PK.explain(PK.best(["hades", "intothebreach", "frostpunk"]));
  assert.match(e.text, /^Each mix shares one genre with the next: Action, Roguelike, Strategy, Simulation\.$/);
});

// words come from the text only, not from JSON brackets of the why array
test("words are clean link names", () => {
  const w = [...PK.words("hades")];
  assert.ok(w.includes("fail state"));
  for (const k of PK.deck()) for (const x of PK.words(k)) assert.ok(!/["\[\]]/.test(x), `${k}: bad word ${x}`);
});

// Hand base chips (owner pick, 2026-12-21): added once when the hand scores, never on a wrong call
test("hand base chips", () => {
  assert.deepEqual([...PK.HANDS].map(h => h.chips), [10, 10, 30, 30, 40, 50, 60]);
  const k = ["rogue", "hades", "intothebreach"], s = PK.score(k, null);
  assert.equal(s.chips, PK.chips("rogue") + PK.chips("hades") + PK.chips("intothebreach") + 60); // Typical Flush base 60
  const w = PK.score(["hades", "tlou"], "bridge");
  assert.equal(w.chips, PK.chips("hades") + PK.chips("tlou")); // wrong call: plain card chips, no base
});
test("base chips need a live card", () => {
  // both cards zeroed by the blind: the Pair base does not score either, total stays 0
  assert.equal(PK.score(["hades", "tlou"], "pair", { id: "zeroGenre", genre: "action" }).total, 0);
});
