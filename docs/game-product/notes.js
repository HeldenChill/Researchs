/* Notebook rules: pure, no DOM. Every change returns a new state, so undo is a list of old states. Global NB. */
const NB = (() => {
  const COLOR = "#1fa58f", KINDS = ["note", "game", "genre", "word"], FIELDS = ["title", "tag", "text", "icon", "color"];
  const isColor = c => /^#[0-9a-f]{6}$/i.test(c);
  const str = v => (typeof v === "string" ? v : "");
  const same = (l, a, b) => (l.a === a && l.b === b) || (l.a === b && l.b === a);
  const has = (s, id) => s.cards.some(c => c.id === id);

  const empty = () => ({ v: 1, cards: [], links: [] });
  const nextId = s => "c" + (Math.max(0, ...s.cards.map(c => +c.id.slice(1))) + 1);
  const add = (s, card) => ({ ...s, cards: [...s.cards, { id: nextId(s), ...card }] });
  const addNote = (s, x, y) => add(s, { kind: "note", x, y, title: "", tag: "", text: "", icon: "book", color: COLOR });
  const addRef = (s, kind, key, x, y) => (s.cards.some(c => c.kind === kind && c.key === key) ? s : add(s, { kind, key, x, y }));
  const patch = (s, id, p) => ({ ...s, cards: s.cards.map(c => (c.id === id ? { ...c, ...p } : c)) });
  function edit(s, id, p) {
    const c = s.cards.find(x => x.id === id);
    if (!c || c.kind !== "note") return s;
    const ok = Object.fromEntries(Object.entries(p).filter(([k, v]) => FIELDS.includes(k) && c[k] !== v));
    return Object.keys(ok).length ? patch(s, id, ok) : s;
  }
  const move = (s, id, x, y) => (has(s, id) ? patch(s, id, { x, y }) : s);
  const remove = (s, id) => (has(s, id) ? { ...s, cards: s.cards.filter(c => c.id !== id), links: s.links.filter(l => l.a !== id && l.b !== id) } : s);

  const link = (s, a, b) => (a === b || !has(s, a) || !has(s, b) || s.links.some(l => same(l, a, b)) ? s : { ...s, links: [...s.links, { a, b, label: "" }] });
  const unlink = (s, a, b) => ({ ...s, links: s.links.filter(l => !same(l, a, b)) });
  const label = (s, a, b, text) => ({ ...s, links: s.links.map(l => (same(l, a, b) ? { ...l, label: text } : l)) });
  const linksOf = (s, id) => s.links.filter(l => l.a === id || l.b === id).map(l => ({ id: l.a === id ? l.b : l.a, label: l.label }));

  /* nearest place around x,y where a new card covers nobody */
  function freeSpot(s, x, y) {
    const free = p => s.cards.every(c => Math.abs(c.x - p.x) >= 150 || Math.abs(c.y - p.y) >= 206);
    for (let r = 0; ; r++) {
      const ring = [];
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++)
        if (Math.max(Math.abs(i), Math.abs(j)) === r) ring.push({ x: x + i * 170, y: y + j * 226 });
      ring.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
      const p = ring.find(free);
      if (p) return p;
    }
  }

  /* a card written elsewhere (over a video) lands next to the newest card */
  function append(s, fields) {
    const last = s.cards.at(-1) || { x: 0, y: 0 }, p = freeSpot(s, last.x, last.y), next = addNote(s, p.x, p.y);
    return edit(next, next.cards.at(-1).id, fields);
  }
  /* storage key, shared by the pages. Checks open pages with ?test, so they never touch the real notes */
  const key = () => (new URLSearchParams(location.search).has("test") ? "gp-notebook-test" : "gp-notebook");

  const dump = s => JSON.stringify(s, null, 1);
  function parse(text) {
    const no = error => ({ ok: false, error });
    let d;
    try { d = JSON.parse(text); } catch { return no("This is not a notebook file."); }
    if (!d || typeof d !== "object" || !Array.isArray(d.cards) || !Array.isArray(d.links)) return no("This is not a notebook file.");
    if (d.v !== 1) return no("This file comes from another version of the notebook.");
    const cards = [], ids = new Set();
    for (const [i, c] of d.cards.entries()) {
      const at = `Card ${i + 1} in the file `;
      if (!c || !/^c\d{1,9}$/.test(str(c.id)) || ids.has(c.id)) return no(at + "has a bad or repeated id.");
      if (!KINDS.includes(c.kind)) return no(at + "is of an unknown kind.");
      if (!Number.isFinite(c.x) || !Number.isFinite(c.y)) return no(at + "has no place on the table.");
      ids.add(c.id);
      const base = { id: c.id, kind: c.kind };
      if (c.kind === "note") cards.push({ ...base, x: c.x, y: c.y, title: str(c.title), tag: str(c.tag), text: str(c.text), icon: str(c.icon) || "book", color: isColor(c.color) ? c.color : COLOR });
      else if (!str(c.key)) return no(at + "does not name its research card.");
      else cards.push({ ...base, key: c.key, x: c.x, y: c.y });
    }
    let state = { v: 1, cards, links: [] };
    for (const l of d.links) if (l) {
      const next = link(state, l.a, l.b);
      state = next === state ? state : label(next, l.a, l.b, str(l.label));
    }
    return { ok: true, state };
  }

  const esc = t => String(t).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  return { empty, addNote, addRef, edit, move, remove, link, unlink, label, linksOf, freeSpot, append, key, dump, parse, esc };
})();
