// Gate for docs/game-product/index.html: script parses and deck structure exists.
// Run: node docs/game-product/tools/check-index.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const page = join(dirname(fileURLToPath(import.meta.url)), "..", "index.html");
const html = readFileSync(page, "utf8");
const fails = [];
const need = (cond, msg) => { if (!cond) fails.push(msg); };

const inline = (html.match(/<script>([\s\S]*)<\/script>/) || [])[1];
// shared plain scripts load before the inline script; data checks read them joined
const SHARED = ["data.js", "feel.js", "faces.js", "notes.js", "quicknote.js"];
for (const f of SHARED) {
  need(html.includes(`<script src="${f}"></script>`), `index.html must load ${f}`);
  try { execFileSync(process.execPath, ["--check", join(dirname(page), f)], { stdio: "pipe" }); }
  catch (e) { fails.push(f + " syntax: " + (e.stderr || e.message).toString().split("\n")[4]); }
}
// scripts of the other pages: syntax only
for (const f of ["poker.js"]) {
  try { execFileSync(process.execPath, ["--check", join(dirname(page), f)], { stdio: "pipe" }); }
  catch (e) { fails.push(f + " syntax: " + (e.stderr || e.message).toString().split("\n")[4]); }
}
const js = inline && SHARED.map(f => readFileSync(join(dirname(page), f), "utf8")).join("\n") + "\n" + inline;
need(js, "no <script> block");
if (js) {
  const tmp = join(tmpdir(), "check-index.js");
  writeFileSync(tmp, inline);
  try { execFileSync(process.execPath, ["--check", tmp], { stdio: "pipe" }); }
  catch (e) { fails.push("script syntax: " + e.stderr.toString().split("\n")[4]); }

  // Task 1: decks and home
  need(/const DECKS\s*=/.test(js), "DECKS object missing");
  for (const id of ["genres", "games", "words"]) need(new RegExp(`\\b${id}\\s*:\\s*\\{`).test(js), `deck ${id} missing`);
  need(/function showHome\(/.test(js), "showHome() missing");
  need(/function openDeck\(/.test(js), "openDeck() missing");
  need(/id="home"/.test(html), "#home view missing");
  // Task 2: engine
  need(/function dealHand\(/.test(js), "dealHand() missing");
  need(/function resetTable\(/.test(js), "resetTable() missing");
  need(/Back to decks/.test(html), "Back to decks button missing");
  // order: WORDS defined before first use in card building
  need(js.indexOf("const WORDS") < js.indexOf("dealHand("), "WORDS must be defined before dealHand");
}

// YouTube refuses embeds from file:// (no Referer, error 153): vidHTML must link out instead
if (js) {
  const src = (js.match(/function vidHTML\([\s\S]*?\n\}/) || [])[0];
  need(src, "vidHTML() missing");
  if (src) {
    const vidHTML = new Function(src + "; return vidHTML;")();
    const v = { id: "mGuYUEuVDYc", t: 'A "quoted" title', by: "Acerola", k: "Analysis" };
    const f = vidHTML(v, "file:"), h = vidHTML(v, "http:");
    need(!/<iframe/.test(f) && /youtube\.com\/watch\?v=mGuYUEuVDYc/.test(f), "file:// must show a YouTube link, not an iframe");
    need(/<iframe[^>]+embed\/mGuYUEuVDYc/.test(h), "http must embed the video");
  }
}

// MIX is keyed by game id; p names 2 genre keys of G in G order (many games may share a pair)
if (js) {
  const grab = name => (js.match(new RegExp(`const ${name}=\\{[\\s\\S]*?\\n\\};`)) || [])[0];
  const gs = grab("G"), ms = grab("MIX");
  need(gs && ms, "G or MIX block not found");
  if (gs && ms) {
    const { G, MIX } = new Function(gs + ms + "; return {G,MIX};")();
    const order = Object.keys(G);
    for (const [id, m] of Object.entries(MIX)) {
      need(!id.includes("+"), `MIX key ${id} must be a game id, not a pair`);
      need(Array.isArray(m.p) && m.p.length === 2 && m.p.every(k => k in G) && order.indexOf(m.p[0]) < order.indexOf(m.p[1]),
        `MIX ${id}: p must be 2 genre keys in G order`);
    }
  }
}

// the other pages load the shared scripts in order and their inline scripts parse
for (const [file, want] of [["game.html", "data.js feel.js poker.js"], ["notebook.html", "data.js feel.js faces.js notes.js"]]) {
  const gp = join(dirname(page), file);
  let g = "";
  try { g = readFileSync(gp, "utf8"); } catch { fails.push(file + " missing"); }
  if (g) {
    const tags = [...g.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).join(" ");
    need(tags === want, `${file} must load ${want} in order, got: ${tags}`);
    const gi = (g.match(/<script>([\s\S]*)<\/script>/) || [])[1];
    need(gi, file + ": no inline <script>");
    if (gi) {
      const tmp = join(tmpdir(), "check-other.js");
      writeFileSync(tmp, gi);
      try { execFileSync(process.execPath, ["--check", tmp], { stdio: "pipe" }); }
      catch (e) { fails.push(file + " script syntax: " + e.stderr.toString().split("\n")[4]); }
    }
  }
}

if (fails.length) { console.log("FAIL\n- " + fails.join("\n- ")); process.exit(1); }
console.log("OK index.html + game.html + notebook.html: scripts parse, 3 decks, home, engine");
