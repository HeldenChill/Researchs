// Full multi-placement game: each season startSeason, bot plays, endSeason. No year targets.
import { CONFIG } from './config.js';
import { makeState } from './board.js';
import { startSeason, endSeason } from './economy.js';

export const ECONOMY_CFG = { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' };

export function runEconomyGame(seed, cfg, bot) {
  const s = makeState(seed, cfg);
  const vitalityByYear = [];
  for (let year = 0; year < cfg.years; year++) {
    for (let q = 0; q < cfg.seasonsPerYear; q++) {
      startSeason(s);
      bot(s);
      endSeason(s);
    }
    vitalityByYear.push(s.vitality);
  }
  const st = s.stats;
  return { seed, finalVitality: s.vitality, vitalityByYear, placements: st.placements, extraPlacements: st.extraPlacements,
    births: st.births, hybridsPlanted: st.hybridsPlanted, poolPlanted: st.poolPlanted, converted: st.converted,
    storeEnd: s.store.length, storeMax: st.storeMax, treesAtEnd: s.trees.length, snagsAtEnd: [...s.cells.values()].filter((c) => c.snag).length, boardFill: s.trees.length / s.cells.size,
    gainPlayer: st.gainPlayer, gainAuto: st.gainAuto, maxWaves: st.maxWaves, waveCapHits: st.waveCapHits };
}
