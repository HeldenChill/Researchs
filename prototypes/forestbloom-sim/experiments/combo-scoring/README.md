# Combo scoring experiment (2026-12-17)

Measurements behind `memory/2026-12-17-forest-bloom-combo-scoring-session.md`. The scripts need a patched copy of the simulator, named `srcx` (ignored by git). The real `src` is not changed.

Run in this folder (Git Bash):

```
cp -r ../../src srcx
sed -i 's/\r$//' srcx/*.js                              # Windows line endings break the patch
tr -d '\r' < engine.patch | patch -p1 -d srcx
node report.mjs    # 4 bots, 10 seeds, 3 lifespans: today's rule against the new rule
node rarity.mjs    # every hand card on every free cell: chance and score of each combo length, about 2 minutes
```

- `engine.patch`: logs cell, soil, path and reaction for each fire; Yew `range 2 cross`; `cfg.soilTimerOnly` (Alder makes no soil when woken). `cfg.soilCombo` and `pathCurve` are the rejected path multiplier, off by default.
- `report.txt`: full output of `report.mjs` on 2026-12-17.
- `report-d.mjs`, `report-d.txt`, [report-d.md](report-d.md): shape D against today and CS-1 (2026-12-19). Build `srcd` like `srcx`, but from the current `src` (it has `fireOnce`), then add the waker log: see `srcd/waves.js`, lines with `waveDue`. Kept out of git like `srcx`.
- `report-scoring.mjs`, [report-scoring.md](report-scoring.md), `scoring-results/`: today, CS-1 and D in the real engine (`cfg.scoring`), 5 bots with the new `scorer`, all 11 trees (2026-12-19). Uses `src` directly; no patch needed.
- `reach.patch` (apply after `engine.patch`) and `reach-*.mjs`: Aspen and Elder reach experiment, results in [reach-report.md](reach-report.md).
