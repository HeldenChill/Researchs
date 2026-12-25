// Grounds (design 2026-12-25-forest-bloom-grounds): what lies on a cell and changes the tree on it. cell.ground = its name, missing = none.
// Everything that asks about ground asks here. No imports, so every rule file can use it.
export const CLAY_YEARS = 3;
export const GROUP_DIRT = { loam: 'broadleaf', sand: 'conifer', meadow: 'flowering', ash: 'pioneer' };

export const GROUPS = Object.values(GROUP_DIRT);

export const groundAt = (state, x, y) => state.cells.get(`${x},${y}`)?.ground ?? null;
export const standsOn = (state, tree, ground) => groundAt(state, tree.x, tree.y) === ground;

// What ground adds to the multiplier of a tree, and from which cell: 1 for its group's dirt, and the soil of every Well beside it.
export function groundParts(state, tree) {
  const parts = [], own = groundAt(state, tree.x, tree.y);
  if (GROUP_DIRT[own] && tree.genome.tags.includes(GROUP_DIRT[own])) parts.push({ kind: own, add: 1, x: tree.x, y: tree.y });
  for (let y = tree.y - 1; y <= tree.y + 1; y++) for (let x = tree.x - 1; x <= tree.x + 1; x++) {
    const c = state.cells.get(`${x},${y}`);
    if (c?.ground === 'well' && c.soil && (x !== tree.x || y !== tree.y)) parts.push({ kind: 'well', add: state.cfg.soilBonus * c.soil, x, y });
  }
  return parts;
}
export const groundBoost = (state, tree) => groundParts(state, tree).reduce((n, p) => n + p.add, 0);

// Wild: for other trees it belongs to all four groups. Its own job stays.
export const groupsOf = (state, tree) => (standsOn(state, tree, 'wild') ? [...tree.genome.tags, ...GROUPS] : tree.genome.tags);

// Memory: the years points read. A living tree there also counts the years of all trees that died there.
export const yearsFor = (cell) => (cell.tree ? cell.tree.age + (cell.ground === 'memory' ? cell.past ?? 0 : 0) : cell.snag?.lived ?? 0);

// Burrow: cell.link = key of the other end. The two cells are neighbors, whatever lies between. Gives the other cell, or undefined.
export const linkOf = (state, x, y) => {
  const c = state.cells.get(`${x},${y}`);
  return c?.ground === 'burrow' && c.link ? state.cells.get(c.link) : undefined;
};

// Clay: years given to a tree, kept off its genome, so its children do not get them.
export const giveYears = (tree) => { tree.worn = (tree.worn ?? 0) - CLAY_YEARS; };

// Echo: an event there is heard on the whole board. A birth happens at both parents. Gives the Echo cell, or undefined.
export function echoes(state, ev) {
  if (groundAt(state, ev.cell.x, ev.cell.y) === 'echo') return ev.cell;
  return ev.type === 'birth' ? state.trees.find((t) => (t.id === ev.sourceId || t.id === ev.affectedId) && standsOn(state, t, 'echo')) : undefined;
}
