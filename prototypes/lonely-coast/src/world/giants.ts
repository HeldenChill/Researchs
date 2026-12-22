import { CONFIG } from '../config.ts';
import { hash, mix } from './random.ts';

/** One bridge, running along x at constant z, from headland x0 to headland x1. */
export interface Giant {
  cell: number;
  x0: number;
  x1: number;
  z: number;
  deckY: number;
  bayDepth: number;
}

/** Land shaped by a giant reaches this far past its ends; it must stay inside the cell. */
const MARGIN = 620;

export function giantAt(seed: number, cell: number): Giant | null {
  const r = (k: number) => hash(seed, cell, k, 1);
  if (cell !== 0 && r(0) >= CONFIG.giantChance) return null;
  const { minLength, maxLength, minDeck, maxDeck } = CONFIG.bridge;
  const length = mix(minLength, maxLength, r(1));
  const slack = (CONFIG.cell - length) / 2 - MARGIN;
  const centre = (cell + 0.5) * CONFIG.cell + (r(3) * 2 - 1) * slack;
  return {
    cell,
    x0: centre - length / 2,
    x1: centre + length / 2,
    z: (r(4) * 2 - 1) * 40,
    deckY: mix(minDeck, maxDeck, r(2)),
    bayDepth: mix(CONFIG.bay.minDepth, CONFIG.bay.maxDepth, r(5)),
  };
}
