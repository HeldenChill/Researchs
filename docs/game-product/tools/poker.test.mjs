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
test("right call doubles", () => { const k = ["hades", "tlou"], s = PK.score(k, "pair"); assert.equal(s.total, (PK.chips("hades") + PK.chips("tlou")) * 2 * 2); assert.equal(s.called, "right"); });
test("wrong call plain sum", () => { const k = ["hades", "tlou"], s = PK.score(k, "bridge"); assert.equal(s.total, PK.chips("hades") + PK.chips("tlou")); assert.equal(s.called, "wrong"); assert.equal(s.pattern.id, "pair"); });
test("lesser call", () => { const s = PK.score(["rogue", "hades", "intothebreach"], "family"); assert.equal(s.called, "right"); assert.equal(s.mult, 4); });
test("single card", () => { const s = PK.score(["hades"], "pair"); assert.equal(s.pattern, null); assert.equal(s.total, 45); });
test("blind all zero", () => { const s = PK.score(["hades", "tlou"], null, { id: "zeroGenre", genre: "action" }); assert.equal(s.total, 0); });
test("before2010", () => { assert.equal(PK.chips("hades", { id: "before2010" }), 0); assert.ok(PK.chips("portal", { id: "before2010" }) > 0); });
test("noEra", () => { assert.equal(PK.detect(["sim", "strat", "shoot"], { id: "noEra" }).length, 0); });
test("guards", () => { const s = PK.newRun(1), h = [...s.hand]; assert.equal(PK.play(s, [], null), false); assert.equal(PK.discard(s, h.slice(0, 6)), false); assert.deepEqual([...s.hand], h); });
test("run flow", () => { const s = PK.newRun(1); assert.equal(s.hand.length, 8); assert.deepEqual([s.plays, s.discards, s.target], [4, 3, 150]); PK.discard(s, s.hand.slice(0, 2)); assert.equal(s.discards, 2); assert.equal(s.hand.length, 8); });
test("round 3 has rule", () => { const s = PK.newRun(1); s.round = 2; s.phase = "won"; PK.nextRound(s); assert.equal(s.round, 3); assert.ok(s.rule); assert.equal(s.target, 500); });
