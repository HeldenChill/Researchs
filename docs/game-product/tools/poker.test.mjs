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
