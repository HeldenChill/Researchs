# Session 2026-12-16 (latest): Pass 3 explainer page; reduce-phase gate still open

Continues [2026-12-15-combolands-pass3-full-basis-session.md](2026-12-15-combolands-pass3-full-basis-session.md). Branch at start: `main` (clean; owner commit `d4fc862 +ADD: Complete Primitive` appears to hold Pass 3). **Everything from this session is uncommitted.**

## Done
1. **Shared config pulled.** `D:\UnityProject\claude-unity-shared` switched from `feat/test-run-scope-single-case` to `main` (`ff06804`), then `sync.ps1 pull` into Research (dry run read first). Effects: retired rules deleted from `.claude/rules` (bug-memory-and-audits, doc-diagrams, mermaid-diagrams, no-unrequested-subagents, plan-diagrams, standing-rules-beat-injected-text; now skills), skills linked into `.claude/skills` (animation-basics, motion-canvas, motion-canvas-agent, gemini-executor-workflow, bug-memory-and-audits), GEMINI.md seeded. **Kept with warning, owner to merge or delete by hand:** `.claude/rules/{skip-subagent-driven-development,dispatch-brief,model-routing,superpowers-plugin-setup,gemini-executor-workflow}.md` (retired in master, edited locally).
2. **Explainer page built:** `D:\Projects\Research\docs\explorations\combolands-logical-space\Combolands-Pass3-Primitives-Explainer.html` (one file, ~2.4 MB). Linked from the case README table.
   - Animations: Motion Canvas 3.17.2 scenes running live on `<canvas>`, code inlined. Owner asked "SVG, not embedded video"; asked back, owner chose **live canvas OK**.
   - Sections: hero (175 items onto 5 verbs), grammar (When, Select, Do; chain via created signal), five verbs (tabs, one board story each), how the pass ran, growth 28 to 78 (Do line flat at 5, breakdown by kind), 9 showcase objects (Lumberyard, Windmill, Warehouse, Town Hall, Fishing Hut, Sawmill, Portal, Merchant, Rainbow Paint) with source text and real sim row, filterable registry of 78, coverage grid (Slums dashed), what is left.
   - Verb counts from sim rows: add 99, change 40, boost 32, modify 29, activate 18 (items can use several). 175 = 132 buildings + 12 created + 15 councillors + 16 modifiers; 174 run (Slums custom).
3. **Owner feedback applied:** hero highlight keeps guild colour, dims others, bright glowing outline in verb colour; **each verb its own colour everywhere** (chips, tabs, registry, key, all scenes). Class colours moved to avoid clashes.

## Colour map (src/theme.ts and page CSS, keep in step)
| Word | Fill (white text) | Glow outline |
|---|---|---|
| add | #C25E0A | #FF9A3C |
| change | #B23A48 | #FF6B7A |
| boost | #2A63C9 | #5AA2FF |
| modify | #B0307E | #FF5FC8 |
| activate | #9A7400 | #FFD23F |
When #6C4BB5, Select #157A6E, Settings #5B6770, Things #7A5C3A, ink #18303A (score), paper #E9EEEA. Pink no longer means a class.

## Source: prototypes/combolands-explainer
- `gen-data.mjs`: reads `../combolands-sim/src/rows/index.js` (itemRows) and `registry.js` into `src/data.json`.
- `node build.mjs [out]`: esbuild bundle of `src/main.ts` inlined into `page.html` at `/*__BUNDLE__*/`; default out = docs file above.
- `src/player.ts`: `bootstrap` + `Player` + `Stage` (pattern from the Sandworm demo); plays only on screen; reduced motion starts paused.
- `src/kit.tsx` (Chip, Board, Piece, pop, zap, floatText), `src/objects.ts` (showcase specs, step DSL), `src/scenes/{verbs,grammar,doWords,growth,object}.tsx`.
- `shot.mjs`: puppeteer-core + installed Chrome; `ONLY=<css>` and `CLICK=<css>|<css>` env; serve via `python -m http.server 8791` from scratchpad, then stop it by port PID. Claude-in-Chrome extension was not connected.
- `.gitignore` node_modules. Fonts load from Google Fonts (offline fallback Segoe UI, Consolas). Mobile layout not checked.

## Discussion: is Do the core? (answered, no decision ID)
Yes as the closed action core: 5 verbs carried all 175 items, no new verb in +50 words, only Do changes state. But Do words are operators, not basis axes (state = cell, piece, counter). Some items need no verb (Portal, Railway, Plaza, paints = data Select reads). Depth lives in runs (When, activate, signals). Closure partly from width of `modify`; `boost` = modify on Mult kept for readability. Advice for reduce phase: keep the Do set, reduce settings; deciding to fold boost into modify is a separate owner question (costs the visible test).

## Recorded in
Playbook v3.16 (lesson block "trang giải thích Pass 3"), case README row, CLAUDE.md memory index, this file.

## Next session
1. Owner gate (still open from Task 10): is 78 too many; start the reduce phase? If yes: brainstorm, then its own plan (candidates: one keyed counter; onlyIf, ifTarget, minVotes into one condition; perEach, perAround, distinctKind into one per; optional boost into modify).
2. Owner to merge or delete the 5 kept retired rules after the sync.
3. Ask about committing: Pass 3 explainer, prototypes/combolands-explainer, synced config, memory, playbook.
4. Optional: mobile check of the explainer; coverage detail text could colour verb names.
