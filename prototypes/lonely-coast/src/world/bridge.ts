import { CONFIG } from '../config.ts';
import type { Giant } from './giants.ts';
import { hash, mix } from './random.ts';
import type { Terrain } from './terrain.ts';

export interface Span {
  xa: number;
  xb: number;
  present: boolean;
  arch: boolean;
  parapetSea: boolean;
  parapetLand: boolean;
}

export interface Pier {
  x: number;
  baseY: number;
  topY: number;
  standing: boolean;
}

/** piers[k] sits between spans[k] and spans[k + 1]. */
export interface Bridge {
  giant: Giant;
  spans: Span[];
  piers: Pier[];
}

export function wholeBridge(g: Giant, t: Terrain): Bridge {
  const { spanTarget, thickness, pierSink, pierLength, width } = CONFIG.bridge;
  const n = Math.round((g.x1 - g.x0) / spanTarget);
  const edge = (i: number) => mix(g.x0, g.x1, i / n);
  const spans = Array.from({ length: n }, (_, i) => ({
    xa: edge(i),
    xb: edge(i + 1),
    present: true,
    arch: true,
    parapetSea: true,
    parapetLand: true,
  }));
  const piers = Array.from({ length: n - 1 }, (_, i) => {
    const x = edge(i + 1);
    let ground = t.height(x, g.z);
    // Lowest ground under the footprint, so no corner hangs over a slope.
    for (const dx of [-pierLength / 2, pierLength / 2]) {
      for (const dz of [-width / 2, width / 2]) ground = Math.min(ground, t.height(x + dx, g.z + dz));
    }
    return { x, baseY: ground - pierSink, topY: g.deckY - thickness, standing: true };
  });
  return { giant: g, spans, piers };
}

/** Break a whole bridge: one gap at most, plus lost parapets and arches. */
export function ruinBridge(seed: number, b: Bridge): Bridge {
  const { gapChance, parapetMissing, archMissing } = CONFIG.bridge;
  const r = (index: number, channel: number) => hash(seed, b.giant.cell, index, channel);
  const n = b.spans.length;
  let from = n;
  let to = n;
  if (r(0, 10) < gapChance) {
    const size = 1 + Math.floor(r(1, 10) * 3);
    from = 2 + Math.floor(r(2, 10) * (n - 3 - size));
    to = from + size;
  }
  const gone = (i: number) => i >= from && i < to;
  return {
    giant: b.giant,
    spans: b.spans.map((s, i) => ({
      ...s,
      present: !gone(i),
      arch: r(i, 11) >= archMissing,
      parapetSea: r(i, 12) >= parapetMissing,
      parapetLand: r(i, 13) >= parapetMissing,
    })),
    piers: b.piers.map((p, i) =>
      gone(i) && gone(i + 1)
        ? { ...p, standing: false, topY: mix(p.baseY, p.topY, mix(0.2, 0.7, r(i, 14))) }
        : { ...p },
    ),
  };
}
