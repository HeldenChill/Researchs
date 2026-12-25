// Run: node --test docs/game-product/tools/notes.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const c = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL("../notes.js", import.meta.url), "utf8") + "\n;globalThis.NB=NB", c);
const NB = c.NB;
const table = n => { let s = NB.empty(); for (let i = 0; i < n; i++) s = NB.addNote(s, i * 200, 0); return s; };
const card = o => ({ id: "c1", kind: "note", x: 0, y: 0, ...o });
const file = (cards, links = []) => JSON.stringify({ v: 1, cards, links });

test("ids never repeat after a delete in the middle", () => {
  const s = NB.addNote(NB.remove(table(3), "c2"), 0, 0);
  assert.equal(s.cards.at(-1).id, "c4");
});

test("old states stay unchanged", () => {
  const s = NB.link(table(2), "c1", "c2"), was = NB.dump(s);
  NB.addNote(s, 1, 1); NB.edit(s, "c1", { title: "new" }); NB.move(s, "c1", 9, 9);
  NB.label(s, "c1", "c2", "why"); NB.remove(s, "c1");
  assert.equal(NB.dump(s), was);
});

test("one link per pair", () => {
  let s = NB.link(table(2), "c1", "c2");
  s = NB.link(NB.link(NB.link(s, "c2", "c1"), "c1", "c1"), "c1", "c9");
  assert.equal(s.links.length, 1);
  s = NB.label(s, "c2", "c1", "same loop");
  assert.equal(NB.linksOf(s, "c1")[0].label, "same loop");
  assert.equal(NB.linksOf(s, "c1")[0].id, "c2");
  assert.equal(NB.unlink(s, "c2", "c1").links.length, 0);
});

test("delete drops links", () => {
  const s = NB.link(NB.link(table(3), "c1", "c2"), "c2", "c3");
  assert.equal(NB.remove(s, "c2").links.length, 0);
});

test("research card is added once and cannot be edited", () => {
  const s = NB.addRef(NB.empty(), "game", "hades", 0, 0);
  assert.equal(NB.addRef(s, "game", "hades", 50, 50), s);
  assert.equal(NB.edit(s, "c1", { title: "x" }), s);
});

test("freeSpot never puts cards on top of each other", () => {
  let s = NB.empty();
  for (let i = 0; i < 30; i++) { const p = NB.freeSpot(s, 0, 0); s = NB.addNote(s, p.x, p.y); }
  for (const a of s.cards) for (const b of s.cards)
    if (a !== b) assert.ok(Math.abs(a.x - b.x) >= 150 || Math.abs(a.y - b.y) >= 206, `${a.id} covers ${b.id}`);
});

test("dump then parse gives the same data", () => {
  let s = NB.addRef(NB.edit(table(1), "c1", { title: "Death", text: "a\nb <i>", tag: "idea", icon: "eye", color: "#e0344f" }), "word", "run", 5, 6);
  s = NB.label(NB.link(s, "c1", "c2"), "c1", "c2", "about");
  const r = NB.parse(NB.dump(s));
  assert.equal(r.ok, true);
  assert.equal(NB.dump(r.state), NB.dump(s));
});

test("bad files are refused", () => {
  const bad = ["{", "null", '{"v":2}', '{"v":1}', file([card({ x: "0" })]), file([card(), card()]),
    file([card({ kind: "video" })]), file([card({ id: "x y" })]), file([null]), file([card({ kind: "game" })])];
  for (const t of bad) { const r = NB.parse(t); assert.equal(r.ok, false, t); assert.ok(r.error.length > 0); }
});

test("parse repairs small damage", () => {
  const r = NB.parse(file([card({ color: "red;x", title: 5 }), card({ id: "c2" })], [{ a: "c1", b: "c9" }, { a: "c1", b: "c2" }, { a: "c2", b: "c1" }, null]));
  assert.equal(r.ok, true);
  assert.equal(r.state.cards[0].color, "#1fa58f");
  assert.equal(r.state.cards[0].title, "");
  assert.equal(r.state.links.length, 1);
});

test("esc leaves no raw markup", () => {
  assert.doesNotMatch(NB.esc(`<img src=x onerror="a">'`), /[<>"']/);
  assert.equal(NB.esc("a & b"), "a &amp; b");
});

test("append adds a written card on a free spot next to the last one", () => {
  const s = NB.append(NB.move(table(1), "c1", 500, 80), { title: "From video", text: "hi", tag: "Hades", icon: "rogue", color: "#8a3ce0", id: "c9" });
  const [a, b] = s.cards;
  assert.equal(b.id, "c2");
  assert.equal(b.title + b.text + b.tag + b.icon + b.color, "From videohiHadesrogue#8a3ce0");
  assert.ok(Math.abs(a.x - b.x) >= 150 || Math.abs(a.y - b.y) >= 206);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 300);
  assert.equal(NB.append(NB.empty(), { title: "first" }).cards.length, 1);
});
