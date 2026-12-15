// Range rule probed 2026-12-15: tile (dx,dy) is in range r when dx*dx+dy*dy < r*(r+1).
export function inRange(dx, dy, r) {
  if (dx === 0 && dy === 0) return false;
  return dx * dx + dy * dy < r * (r + 1);
}

const inGrid = (x, y, w, h) => x >= 0 && y >= 0 && x < w && y < h;

export function tilesInRange(x, y, r, w, h) {
  const out = [];
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++)
      if (inRange(dx, dy, r) && inGrid(x + dx, y + dy, w, h)) out.push({ x: x + dx, y: y + dy });
  return out;
}

export function adjacent8(x, y, w, h) {
  const out = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if ((dx || dy) && inGrid(x + dx, y + dy, w, h)) out.push({ x: x + dx, y: y + dy });
  return out;
}

export function orth4(x, y, w, h) {
  return [[0, -1], [-1, 0], [1, 0], [0, 1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    .filter((p) => inGrid(p.x, p.y, w, h));
}
