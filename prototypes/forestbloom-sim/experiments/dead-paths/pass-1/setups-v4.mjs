// Replacement setups (brief 2026-12-20-...-replacements), DATA ONLY. No engine import, nothing runs here.
// Trees are placed in list order, so tree IDs and order follow the list. Runtime event names are the engine's.
// Each pair differs only at `intervention` (a JSON path into the setup).
const BASE = { breedAge: 99, breedCooldown: 3, lifespan: 10 };
const T = (name, tags, x, y, age, rule, extra = {}) => ({ name, tags, ...BASE, ...extra, x, y, age, rule });
const FILLER = { when: { always: true }, reach: { range: 0 }, do: [{ verb: 'boost', amount: 0 }] }; // valid aura that changes nothing
const card = (id) => ({ id, bornSeason: -1, genome: { name: `Card${id}`, tags: ['broadleaf'], ...BASE, rules: [structuredClone(FILLER)] } });
const ACT = (filter) => ({ verb: 'activate' });
const CFG = { boardSize: 5, chainMode: 'waves', scoring: 'd', soilModel: 'scalar', seasonMode: 'multi', presetSet: 'reaction', mutationChance: 0 };

function c2(bCountdown) {
  return { case: 'C2', seed: 202, cfg: CFG, intervention: ['trees', 2, 'countdown'], store: [],
    trees: [
      T('A', ['broadleaf'], 1, 2, 3, { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [ACT()] }, { countdown: 1 }),
      T('S', ['flowering', 'conifer'], 2, 2, 3, { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }, { countdown: 4 }),
      T('B', ['flowering'], 2, 1, 3, { when: { every: 3 }, reach: { range: 1 }, filter: { tags: ['conifer'] }, do: [ACT()] }, { countdown: bCountdown }),
    ],
    schedule: [{ do: 'startSeason' }, { do: 'endSeason' }] };
}

function c3(on) {
  return { case: 'C3', seed: 203, cfg: CFG, intervention: ['trees', 1, 'rule', 'do'], store: [card(1)],
    trees: [
      T('T', ['broadleaf'], 2, 2, 3, { when: { every: 3 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }, { countdown: 3 }),
      T('Caller', ['broadleaf'], 2, 1, 3, { when: { on: 'neighbor planted' }, reach: { range: 1 }, do: on ? [{ verb: 'add', amount: 0 }, ACT()] : [{ verb: 'add', amount: 0 }] }),
    ],
    schedule: [{ do: 'startSeason' }, { do: 'mark', label: 'before placement' },
      { do: 'play', from: 'store', id: 1, x: 1, y: 1, pay: [] }, { do: 'mark', label: 'after placement' },
      { do: 'endSeason' }, { do: 'mark', label: 'after season 0 end' },
      { do: 'startSeason' }, { do: 'endSeason' }, { do: 'mark', label: 'after season 1 end' },
      { do: 'startSeason' }, { do: 'endSeason' }, { do: 'mark', label: 'after season 2 end' }] };
}

function c6(on) {
  return { case: 'C6', seed: 206, cfg: CFG, intervention: ['trees', 0, 'rule', 'do'], store: [],
    trees: [
      // No pick: the forced-birth chooser (oldest) would turn into a random pick when the birth step is removed.
      T('Linden', ['broadleaf'], 1, 2, 3, { when: { every: 1 }, reach: { range: 1 },
        do: on ? [{ verb: 'add', amount: 5 }, { verb: 'change', op: 'create child' }] : [{ verb: 'add', amount: 5 }] }, { lifespan: 8, countdown: 1 }),
      T('M', ['broadleaf'], 2, 2, 3, FILLER),
    ],
    schedule: [{ do: 'startSeason' }, { do: 'mark', label: 'season 0 start' }, { do: 'endSeason' }, { do: 'mark', label: 'after season 0 end' },
      { do: 'startSeason' }, { do: 'mark', label: 'season 1 start' }, { do: 'endSeason' }, { do: 'mark', label: 'after season 1 end' }] };
}

function c7(on) {
  return { case: 'C7', seed: 207, cfg: CFG, intervention: ['trees', 2, 'rule', 'do'], store: [card(1), card(2), card(3)],
    trees: [
      T('K', ['broadleaf'], 1, 2, 3, { when: { on: 'neighbor planted' }, reach: { range: 1 }, filter: { tags: ['conifer'] }, do: [{ verb: 'change', op: 'remove' }] }),
      T('V', ['conifer'], 2, 2, 1, FILLER),
      T('Rw', ['flowering'], 3, 2, 3, { when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] },
        do: on ? [{ verb: 'add', amount: 0 }, { verb: 'change', op: 'remove' }] : [{ verb: 'add', amount: 0 }] }),
    ],
    schedule: [{ do: 'startSeason' }, { do: 'play', from: 'store', id: 1, x: 1, y: 1, pay: [] }, { do: 'mark', label: 'after placement 1' },
      { do: 'play', from: 'store', id: 2, x: 2, y: 2, pay: [3], expectOccupiedAtSetup: true }, { do: 'mark', label: 'after placement 2 attempt' }] };
}

export const SETUPS = {
  'C2-due': c2(1), 'C2-late': c2(3), 'C3-on': c3(true), 'C3-off': c3(false),
  'C6-on': c6(true), 'C6-off': c6(false), 'C7-on': c7(true), 'C7-off': c7(false),
};
export const PAIRS = [['C2-due', 'C2-late'], ['C3-on', 'C3-off'], ['C6-on', 'C6-off'], ['C7-on', 'C7-off']];

// Report 3's mistaken setups, rebuilt as data for negative tests (must be rejected).
export const OLD_MISTAKES = {
  'old C2-late (every 1, countdown 3)': (() => { const s = c2(3); s.trees[2].rule.when.every = 1; return s; })(),
  'old C3 (raw on planted)': (() => { const s = c3(true); s.trees[1].rule.when.on = 'planted'; return s; })(),
  'old C6 (partner with empty do)': (() => { const s = c6(true); s.trees[1].rule = { when: { always: true }, reach: { range: 0 }, do: [] }; return s; })(),
  'old C7 (raw on planted)': (() => { const s = c7(true); s.trees[0].rule.when.on = 'planted'; return s; })(),
};
// An unrelated extra difference inside a pair must also be rejected.
export const BAD_PAIR = (() => { const b = c3(false); b.trees[0].age = 4; return ['C3-on (control)', c3(true), 'C3-off with T age changed', b]; })();
