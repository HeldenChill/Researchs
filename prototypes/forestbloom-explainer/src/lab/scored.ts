// Shape D, "score flows back" (owner SF-6 to SF-8, 2026-12-19).
// value = (own points + absorbed) x mult x m, where m = trees that woke it in one wave.
// A woken tree splits its value equally between its m wakers. Total = values of trees nobody woke.
export interface DNode { step: number; points: number; mult: number; wakers: number[] }

export function scoreD(nodes: DNode[]): { value: number[]; absorbed: number[]; total: number } {
  const value = nodes.map(() => 0), absorbed = nodes.map(() => 0);
  const order = nodes.map((_, i) => i).sort((a, b) => nodes[b].step - nodes[a].step);
  let total = 0;
  for (const i of order) {
    const { points, mult, wakers } = nodes[i], m = Math.max(1, wakers.length);
    value[i] = (points + absorbed[i]) * mult * m;
    if (!wakers.length) total += value[i];
    for (const j of wakers) absorbed[j] += value[i] / m;
  }
  return { value, absorbed, total };
}
