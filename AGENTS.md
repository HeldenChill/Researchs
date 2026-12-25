# Research Workspace Context

This workspace is dedicated to computational research, psychological dynamical modeling, complexity science, and simulation design.

## Forest_Bloom simulation passes

Follow the [CPU budget](memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for every pass, test and rerun on this PC. Include the link in future handoffs. Use one worker, target 50% of one logical processor and pause at 70% measured over one second. The owner monitors temperature. Skip temperature tracking and HWMonitor checks. Stop on an owner heat warning and wait for permission to resume.

## Installed Skills & Capabilities

### 1. Superpowers
- brainstorming - Interactive design exploration and requirements breakdown
- writing-plans - Drafting detailed implementation plans with verification steps
- executing-plans - Executing plans step-by-step
- systematic-debugging - Root cause investigation before changes
- test-driven-development - TDD workflows
- verification-before-completion - Validating all criteria before finishing
- using-superpowers - Router and reference for superpower workflows

### 2. Caveman Suite
- caveman - Ultra-compressed communication mode
- cavecrew - Delegating tasks to specialized subagents
- caveman-commit - Compressed conventional commits
- caveman-compress - Compressing memory files
- caveman-review - Compressed code/document review
- caveman-stats - Token usage and mode attribution

---

## Project-Internal Memory (`memory/`)
- [Forest_Bloom · Event feedback study, five sets](memory/2026-12-25-forest-bloom-event-feedback-session.md) — **Resume here for feedback and events (2026-12-25).** Owner: only planting is clearly shown. Built [event-feedback.html](docs/explorations/forest-bloom-word-game/event-feedback.html): press any of the 5 events a tree can hear, or a real 7-wave chain. Owner: studies are **buttons that react, not video**; keep the current look as set 1; **a chain must not overload or confuse**. Sets: 1 loud, 2 spark, 3 floor, 4 bubble (Claude's pick), 5 track. **Not judged:** "ok, it enough now" is no pick. Uncommitted, pixel page unchanged. Found by reading code: the page tries to clear a tree before showing its death when both fall in one year. Playbook v3.64.
- [Forest_Bloom · The pixel page says why years were lost](memory/2026-12-25-forest-bloom-page-explains-losses-session.md) — **Resume here for the pixel page (2026-12-25).** Owner: "make those five pixel page fixes, keep the rules". Built and seen in Chrome: who took years and why, birth price in words, lost years stay until the next move, clearer Fig sentence, later mates shown while aiming. The owner has not judged it yet. Committed and pushed on `research/game-product`, not on `main`. **Next session: [resume here](memory/2026-12-25-forest-bloom-page-explains-losses-session.md#resume-here)**, re-read the playbook first, check `git status`. Known limit: the "Later children" words assume nothing else takes years from either tree. Browser checks only under the CPU cap (`prototypes/keycap-flat/capped.ps1`). Playbook v3.63.
- [Forest_Bloom · Tree groups, chains, breeding and Fig](memory/2026-12-25-forest-bloom-tree-groups-session.md) — **Resume here for words and rules (2026-12-25).** **Newest: [tree sandbox](prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#tree-sandbox-which-new-trees-answer-a-planting), one set of new trees passes, not in the set, waiting for the owner.** Group = job: 4 groups with the new Pioneer, 14 trees, 24 words, laws L14 to L16. Simulator set `groups`, made on branch `feat/forestbloom-tree-groups`, now merged into `main` and pushed (`c2cb149`). Judge trees by points **and** connections (owner). In the set since then: Cypress hears a birth, children get the full life. Failed, kept as switches: Fig picking the oldest, breeding by age. Fig's new kill, in the set (owner): it [strangles](.cursor/plans/design/2026-12-25-forest-bloom-fig-kill-ideas.md) the oldest host, two years per act, no poison, and the dead host feeds the soil. Score × 3.06, chains of 4+ steps at 58%. Poison as a tool, in the set (owner): Walnut stands in Willow's place and wakes its neighbors every year for a year of life each. Score as before, chains of 5 and 6 steps, old poison ended, 21 words in use. **[Breeding](memory/2026-12-25-forest-bloom-tree-groups-session.md#start-here-breeding), in the set (owner):** abilities of both parents merge, numbers rarely rise and can fall, inside limits, and every birth costs both parents 10% of their life, too old trees cannot breed. Score × 1.5 to × 1.8 for bots that plant bred seeds, × 0.55 for the farmer, who does not: tell the owner. **Recipe clear + wake:** built and tested, [did not pass](prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-1-clear-and-wake), off behind a switch. **Recipe clear + birth:** [passes](prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-2-clear-and-birth), in the set (owner). **Soil ceiling:** [design](.cursor/plans/design/2026-12-25-forest-bloom-soil-ceiling.md) decided: none (owner chose A). **Pixel page plays the group set:** [built](memory/2026-12-25-forest-bloom-tree-groups-session.md#pixel-page-plays-the-group-set) (approved by the owner), open [breach-trees.html](docs/explorations/forest-bloom-word-game/breach-trees.html). **Next: [resume here](memory/2026-12-25-forest-bloom-tree-groups-session.md#resume-here-last-session-of-2026-12-25)**, plan finished, owner: "ok, it good now". Four questions for play still open, ask what comes next. [Report](prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md). Playbook v3.61.
- [Forest_Bloom · Pixel board, cards and hybrids](memory/2026-12-24-forest-bloom-art-concepts-session.md) — Resume here for art (2026-12-24). **Newest, on main: [Flat and 3D view switch](memory/2026-12-24-forest-bloom-art-concepts-session.md#flat-and-3d-view-switch). Owner 2026-12-25: "3D is good. Keep it". Flat still loads first.** [Pixel page](docs/explorations/forest-bloom-word-game/breach-trees.html) like Into the Breach, clusters of trees per cell, real scoring: "ohh, it good". Owner rule: **scoring must be understood from the picture, not from text.** Eight wordless score looks plus the old list in a dropdown (keys 1 to 9, Replay, speed). Owner: "let it be like that now", all stay, no pick. **Before the switch: played with cards and seeds, real hybrids in three looks, and motions for growing, dying, breeding and roots. The owner reacted to the cards only: smooth ones were "terrible", now pixel art in one centered hand, dealt from a face-down pile, with three ways to show a bred card in a dropdown. Got "ok", not a pick. Open: which bred card way and which hybrid look to keep.** Before that, the same day: Yggdrasil look liked best and **Simple trees** approved in the [grove demo](docs/explorations/forest-bloom-word-game/grove-land.html), with **True to rules** (one meaning per visual), but the owner could not understand play there. Dropped: Living keycaps. 24 concepts ([flat trees](docs/explorations/forest-bloom-word-game/art-concepts.html), [other worlds](docs/explorations/forest-bloom-word-game/theme-concepts.html), [pixel art](docs/explorations/forest-bloom-word-game/pixel-concepts.html)) and the [board harmony](docs/explorations/forest-bloom-word-game/board-harmony.html) study. Playbook v3.53.
- [Lonely Coast · Procedural world with giant bridges](memory/2026-12-23-lonely-coast-session.md) — Resume here. Endless first-person coast, giants first. Version 1 and lighting rework from branch `feat/lonely-coast`, merged to main 2026-12-23. Owner: "not so good but left it be like that, we will research deeply later". Next: ask what looks wrong, then deep visual research. [Hub](docs/explorations/lonely-coast/README.md). Playbook v3.46.
- [Forest_Bloom · Trees on dirt, three looks](memory/2026-12-22-forest-bloom-grove-art-session.md) — Earlier art, superseded 2026-12-24. [Grove study](docs/explorations/forest-bloom-word-game/grove-land.html) shows one board in Dorfromantik, Terra Nil and Yggdrasil looks. Owner: keep all three as they are, no winner picked. Keycap figures dropped, shape trees rejected. Three games added to Game Product. Playbook v3.46.
- [Forest_Bloom · Keypop visuals and scoring](memory/2026-12-22-forest-bloom-keypop-session.md) — Owner liked the offline [Gameplay demo](docs/explorations/forest-bloom-word-game/keycap-grid.html#gameplay). Try Five switches and styles 1, 3, 6, 8. Demo values only. Use for scoring feedback. The grove study above is the newer art direction. Playbook v3.45.
- [Forest_Bloom keyboard study](memory/2026-12-21-forest-bloom-keycap-art-direction-session.md) — Earlier 3D study and mechanical keyboard direction. The December 22 Keypop handoff supersedes its grid and next steps. Playbook v3.39.
- [Forest_Bloom · Resume the 2026-12-20 session](memory/2026-12-20-forest-bloom-dead-paths-session.md) — Dead paths Pass 2 closed. Owner kept mechanics, balance and 23 core words. No Pass 3 approved. Playbook v3.39.
- [Forest_Bloom dead paths · Pass 2 review](memory/2026-12-20-forest-bloom-dead-paths-pass-2-review.md) — Read the [verified corrections](prototypes/forestbloom-sim/experiments/dead-paths/pass-2/REPORT.md#corrections-after-review-2026-12-20) before the original headline. Triggering earned the immediate gain in 19/19 deliberate decisions. Replanting has situational value. [Results](memory/2026-12-20-forest-bloom-dead-paths-pass-2-results.md) · [Original brief](memory/2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md).
- [Forest_Bloom dead paths · Pass 1 review](memory/2026-12-20-forest-bloom-dead-paths-pass-1-results.md) — Reports 3 and 4 reviewed. Seven matched comparisons establish local mechanics. All Pass 1 slots spent.
- [Forest_Bloom art direction](memory/2026-12-19-forest-bloom-art-direction-session.md) — Earlier island and voxel Yew trials, before the keyboard direction. Playbook v3.35.
- [Forest_Bloom soil simulation session](memory/2026-12-20-forest-bloom-soil-simulation-session.md) — Historical Soil v1 passes 1–5. Current direction is deliberate cell and regional upgrades.
- [Forest_Bloom Soil v1 pass 5](memory/2026-12-20-forest-bloom-soil-pass-5-results.md) — Trees-only sharing concentrates Potential. Including empty cells can prepare future sites. Richness sweep parked.
- [Forest_Bloom Soil v1 pass 4](memory/2026-12-19-forest-bloom-soil-pass-4-results.md) — Earlier transport decisions. Ability-defined targets, one shared budget and comparison of distributions.
- [Forest_Bloom Soil v1 decisions](memory/2026-12-19-forest-bloom-soil-pass-2-results.md) — [Pass 3 results](prototypes/forestbloom-sim/experiments/soil-v1/pass-3/REPORT.md) compare death deposits and converter access in 810 games. Balance decision open.
- [Forest_Bloom Soil v1 built](memory/2026-12-19-forest-bloom-soil-v1-build.md) — Historical simulator and experiments on main at `8a3c343`. [Earlier Soil v1 pass 2 handoff](memory/2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md).
- [Forest_Bloom Soil Language v1](memory/2026-12-19-forest-bloom-soil-language-v1.md) — Owner approved stored Potential and productive depletion. [Opus handoff](memory/2026-12-19-forest-bloom-soil-opus-handoff.md).
- [Forest_Bloom Shape D scoring](memory/2026-12-19-forest-bloom-score-formula-session.md) — Earlier. Shape D on main, scoring experiments and open balance questions. Playbook v3.34.
- [Forest_Bloom soil and Fig session close](memory/2026-12-18-forest-bloom-soil-resume.md) — Earlier Fig evidence under scalar soil.
- [Forest_Bloom session close](memory/2026-12-18-forest-bloom-session-close.md) — Earlier. Owner approved R1–R5 and Q1–Q3. Start with Fig, improve decision tests, prioritize F2 run 3. Playbook v3.29.
- [Forest_Bloom value inversion](memory/2026-12-18-forest-bloom-value-inversion.md) — Design archive. Candidate trees, conflicting incentives and Claude’s generator findings. TG-1 through TG-5 and group selection remain open.
- [Forest_Bloom tree generation](memory/2026-12-18-forest-bloom-tree-generation.md) — Owner and Codex lead design. [Claude implementation handoff](memory/2026-12-18-forest-bloom-claude-handoff.md).
- [Emergence and meaningful choices](memory/2026-12-18-logical-space-emergence.md) — 2026-12-18. AG-18 / L22, Base Theory v0.3.2-draft. Resume Forest_Bloom here for Elder dominance and the reach results.
- [Forest_Bloom multiple placements and seed energy](memory/2026-12-17-forest-bloom-seed-energy.md) — 2026-12-17. Resume here for placement costs, hybrid storage, discovery, conversion safeguards and simulation versus playable tests. Design only. Playbook v3.22.
- [Forest_Bloom tree chains and soil](memory/2026-12-17-forest-bloom-tree-soil-session.md) — 2026-12-17. Owner decisions and rationale for tree reactions, inheritance, placement, visibility and cultivation. [Soil comparisons](memory/2026-12-17-forest-bloom-soil-depletion.md) await simulation. [Prior simulator and FBG-14](memory/2026-12-16-forest-bloom-word-game-session.md). Playbook v3.21.
- [DSP Knowledge as Logical Space and Study Notebook](memory/2026-12-10-dsp-knowledge-logical-space-session.md) — 2026-12-10. First non-game case. Pass 1 covers seven chapters. The HTML notebook has 41 concept lessons, with the accepted convolution lesson using a one-tick echo. Playbook v3.9 records the teaching practices. Resume Pass 1 with a beginner walkthrough of the concept sequence. Pass 2 awaits owner approval.
- [Sandworm 3D Cockpit, Slide-Reflect & Sonar UI](memory/2026-11-27-sandworm-cockpit-and-collision-session.md) — 2026-11-27, later: merged `Temp` & `Temp_2` into `main`; installed `VideoZero/skills` + `frontend-design`; redesigned Driver HUD + added `+140 m` sonar minimap; added momentum-scaled reflection, bottom collision (removed `limitDive`), and angled slide-reflect; built 3D fixed-seat cockpit (`overview` / `drive` / `interior` stub / `cctv` stub) with `easeInOutCubic` + arc zoom (`65/65` tests, `vite build` ok, uncommitted).
- [Sandworm Driver demo and movement iteration](memory/2026-11-27-sandworm-driver-html-demo-session.md) — Earlier on 2026-11-27: built the playable Driver demo at `prototypes/sandworm-driver-demo/`, then fixed jitter, momentum (now stored state), collision feedback, added `F3` tuning popup, 28 m depth with underground shader, and head steering (`A`/`D` turn, `W` push, `S` brake; owner pick A); 60/60 tests, feel not yet playtested; open: popup additions and food-value bug; `prototypes/kits/` cloned; branch `feat/sandworm-driver-demo`, uncommitted; playbook v3.5 lessons.
- [Co-op Sandworm Survival](memory/2026-11-26-sandworm-coop-logical-space-session.md) — 2026-11-26: new co-op case, research and logical-space docs at docs/explorations/sandworm-coop-survival/, decisions SW-1 to SW-3, HTML explainer demo, playbook v3.3. Sessions between 2026-11-12 and 2026-11-20 are indexed in CLAUDE.md.
- [Logical Space critique and study plan](memory/2026-11-03-logical-space-critique-and-study-session.md) — Critique H1 to H6, core v0.3-draft (L1–L17, AG-7 to AG-11), playbook v3.1, Designer Guide, Forest_Bloom FB-1 (sandbox C encompasses Terra Nil-style levels A, P0 approved, Hill-number Y signal, hybrid QD level search), reference case deferred until Forest_Bloom migration.
- [Forest_Bloom review and basis ladder](memory/2026-10-24-forest-bloom-review-and-basis-ladder-session.md) — Forest_Bloom read-only audit vs v0.2, AG-6 basis ladder (detector vs spec), core v0.2.1, playbook v2.1, open T2 to T4, I2 detector next.
- [Base theory v0.2 session](memory/2026-10-24-logical-space-base-theory-session.md) — Owner's theory intent, agreed decisions AG-1 to AG-5, new core theory files, Bump_Hero first pass, deferrals.
- [Previous session / Forest_Bloom handoff](memory/2026-10-04-project-review-corrections-and-forest-bloom-handoff.md) — Owner's clarified logical-game-space goal, approved corrections, verified checks and next-session limits.
- [`memory/conversation-summary.md`](memory/conversation-summary.md) — Comprehensive log and synthesis of research dialogues, paradigm shifts, and cross-disciplinary models.
- [`memory/theoretical-foundations.md`](memory/theoretical-foundations.md) — Mathematical formulations (Langevin SDE, Hysteresis, CSD, Coupled Oscillators, Two-Tier 6D Engine, Dynamical Nemesis).

---

## Council of Expert Agents (`agents/`)
- [`agents/README.md`](agents/README.md) — Registry and invocation protocols for the Expert Council.
- **TS. Alex Vance:** [`agents/alex-vance/AGENT.md`](agents/alex-vance/AGENT.md) | Memory: [`agents/alex-vance/memory.md`](agents/alex-vance/memory.md) (Dynamical Systems, SDE, Topology).
- **TS. Elena Rostova:** [`agents/elena-rostova/AGENT.md`](agents/elena-rostova/AGENT.md) | Memory: [`agents/elena-rostova/memory.md`](agents/elena-rostova/memory.md) (Neurobiology, Polyvagal, CB5T).
- **Kai Sorenson:** [`agents/kai-sorenson/AGENT.md`](agents/kai-sorenson/AGENT.md) | Memory: [`agents/kai-sorenson/memory.md`](agents/kai-sorenson/memory.md) (Game Architecture, 10Hz/1Hz Loop, Nemesis System).
- **GS. Marcus Thorne:** [`agents/marcus-thorne/AGENT.md`](agents/marcus-thorne/AGENT.md) | Memory: [`agents/marcus-thorne/memory.md`](agents/marcus-thorne/memory.md) (Empirical Psychology, 5 Stress-Test Scenarios).
- **GS. Gabriel Brandt:** [`agents/gabriel-brandt/AGENT.md`](agents/gabriel-brandt/AGENT.md) | Memory: [`agents/gabriel-brandt/memory.md`](agents/gabriel-brandt/memory.md) (Cognitive Volition, Agency Cybernetics, Downward Causality & Willpower $\mathcal{W}$).
- **GS. Thaddeus Mercer:** [`agents/thaddeus-mercer/AGENT.md`](agents/thaddeus-mercer/AGENT.md) | Memory: [`agents/thaddeus-mercer/memory.md`](agents/thaddeus-mercer/memory.md) (Social Cognition, Moral Neuroethics, Epistemic Networks & Beliefs $\mathcal{P}$).
- **GS. Valeria Moreau:** [`agents/valeria-moreau/AGENT.md`](agents/valeria-moreau/AGENT.md) | Memory: [`agents/valeria-moreau/memory.md`](agents/valeria-moreau/memory.md) (Social Neuroscience, Attachment Topologies & Relational Dynamics $\mathcal{R}$).
- **GS. Alistair Finch:** [`agents/alistair-finch/AGENT.md`](agents/alistair-finch/AGENT.md) | Memory: [`agents/alistair-finch/memory.md`](agents/alistair-finch/memory.md) (Computational Environmental Physics, Perturbation Dynamics & Event Causality $\mathcal{E}$).
- **GS. Viktor Lindqvist:** [`agents/viktor-lindqvist/AGENT.md`](agents/viktor-lindqvist/AGENT.md) | Memory: [`agents/viktor-lindqvist/memory.md`](agents/viktor-lindqvist/memory.md) (Adaptive Physiology, Metabolic Allostasis & Bioenergetic Dynamics $\mathcal{H}$).

---

## Research Documents & Specifications

### 1. Core Theoretical Hub
- [`Mo-Hinh-Tam-Ly-Va-Sang-Chan-Da-Chieu.md`](Mo-Hinh-Tam-Ly-Va-Sang-Chan-Da-Chieu.md) — Core paper on modeling psychological systems and trauma in multi-dimensional state space.

### 2. Specialized Monographs
- [`Nghien-Cuu-Vat-Ly-Tinh-Troi-Va-Tri-Thong-Minh.md`](Nghien-Cuu-Vat-Ly-Tinh-Troi-Va-Tri-Thong-Minh.md) — Physics of Emergence, String Theory, "More is Different", and Substrate Independence.
- [`Nghien-Cuu-Sinh-Hoc-Tien-Hoa-Va-Noi-So-Cai-Chet.md`](Nghien-Cuu-Sinh-Hoc-Tien-Hoa-Va-Noi-So-Cai-Chet.md) — Evolutionary Biology, Homeostatic Loops, Negative Entropy, Markov Blankets, and Polyvagal Theory.
- [`Nghien-Cuu-Sang-Chan-Nhan-Tao-Con-Nguoi-Va-AI.md`](Nghien-Cuu-Sang-Chan-Nhan-Tao-Con-Nguoi-Va-AI.md) — Computational Trauma, Hopfield Spurious Attractors, and Over-Alignment as Fawn/Freeze.
- [`Nghien-Cuu-Y-Chi-Dao-Va-Vong-Lap-Hoi-Tiep-Vu-Tru.md`](Nghien-Cuu-Y-Chi-Dao-Va-Vong-Lap-Hoi-Tiep-Vu-Tru.md) — Willpower as "The Hand that Shapes the Landscape", The Dao, and the Cosmic Strange Loop.
- [`Nghien-Cuu-Chuyen-Sau-Mo-Hinh-Tinh-Cach-Big-Five.md`](Nghien-Cuu-Chuyen-Sau-Mo-Hinh-Tinh-Cach-Big-Five.md) — Empirical Foundations, Neurobiology, Cybernetic Big Five Theory (CB5T), and Dynamical Modeling of the Big Five Personality Model.

### 3. Simulation & Game Design
- [`Thiet-Ke-Game-Mo-Phong-Tam-Ly-Emergence.md`](Thiet-Ke-Game-Mo-Phong-Tam-Ly-Emergence.md) — Game Design Document for Emergent Psychological Simulation (`Project Anima`).
- [`Phan-Tich-He-Thong-Tam-Ly-Cac-Reference-Game.md`](Phan-Tich-He-Thong-Tam-Ly-Cac-Reference-Game.md) — Comparative Analysis of Psychological Systems in Reference Games (RimWorld, Dwarf Fortress, Frostpunk, Disco Elysium, Darkest Dungeon, etc.).
- [`Phan-Tich-Chuyen-Sau-Tam-Ly-Dwarf-Fortress-Va-Disco-Elysium.md`](Phan-Tich-Chuyen-Sau-Tam-Ly-Dwarf-Fortress-Va-Disco-Elysium.md) — Deep-dive Architecture Analysis of Character Psychological Systems in Dwarf Fortress & Disco Elysium.
- [`docs/superpowers/specs/2026-09-27-psychological-trauma-simulation-design.md`](docs/superpowers/specs/2026-09-27-psychological-trauma-simulation-design.md) — Technical Specification for 3D SDE Interactive Simulation (FastAPI + Three.js).
- [`docs/superpowers/specs/2026-10-01-forest-bloom-symbiotic-defense-design.md`](docs/superpowers/specs/2026-10-01-forest-bloom-symbiotic-defense-design.md) — Technical Specification for Autonomous Discrete Sandbox (`Forest_Bloom`, Unity 6).
- [`docs/superpowers/plans/2026-10-01-forest-bloom-symbiotic-defense.md`](docs/superpowers/plans/2026-10-01-forest-bloom-symbiotic-defense.md) — Implementation Plan & 50-Step Ecological Smoke Test (external acceptance pending).

### 4. Case Study & Game Space Explorations (`docs/explorations/`)
- [`docs/explorations/limbus-company-logical-space/`](docs/explorations/limbus-company-logical-space/) — Phân rã Không Gian Logic Core Combat Limbus Company thành $\mathcal{G} = \langle \mathcal{S}, \mathcal{A}, \hat{\mathbb{O}}, \Omega \rangle$.
  - Tài liệu đặc tả: [`Khong-Gian-Logic-Core-Gameplay-Limbus-Company.md`](docs/explorations/limbus-company-logical-space/Khong-Gian-Logic-Core-Gameplay-Limbus-Company.md).
  - Bách khoa cơ học: [`Toan-Bo-Cac-Yeu-To-Gameplay-Limbus-Company.md`](docs/explorations/limbus-company-logical-space/Toan-Bo-Cac-Yeu-To-Gameplay-Limbus-Company.md).
  - Branch Playbook: [`playbook-limbus-combat-analysis.md`](docs/explorations/limbus-company-logical-space/meta/playbook-limbus-combat-analysis.md).
  - Branch Memory: [`memory.md`](docs/explorations/limbus-company-logical-space/meta/memory.md).


### 5. Interactive Archive
- [`Cuoc-Tro-Chuyen-Khong-Gian-Tam-Ly-Va-Y-Chi.html`](Cuoc-Tro-Chuyen-Khong-Gian-Tam-Ly-Va-Y-Chi.html) — Interactive HTML archive with KaTeX formulas and zoomable Mermaid diagrams.

### 6. Meeting Minutes Archive (`MeetingMinutes/`)
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Khao-Sat-Kiem-Dinh-Khong-Gian-Tam-Ly.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Khao-Sat-Kiem-Dinh-Khong-Gian-Tam-Ly.md) — Official Minutes: 4-Pillar Scrutiny of Psychological Axes, Plan B (Two-Tier 6D Engine) & Dynamical Nemesis System.
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Xac-Dinh-Cac-Khong-Gian-Project-Anima.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Xac-Dinh-Cac-Khong-Gian-Project-Anima.md) — Official Minutes: Identification & Topology Audit of the Master 6-Space Architecture.
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Y-Chi.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Y-Chi.md) — Official Minutes: Deconstruction of Meta-Volitional Space & Warping Operator ($\mathcal{W}$).
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Niem-Tin.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Niem-Tin.md) — Official Minutes: Deconstruction of Value & Belief Space ($\mathcal{P}$) and Thought Cabinet Lifecycle.
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Quan-He.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Quan-He.md) — Official Minutes: Deconstruction of Interpersonal & Relational Space ($\mathcal{R}$), Sparse Multi-Graph & Dynamic Nemesis.
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Su-Kien.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Su-Kien.md) — Official Minutes: Deconstruction of Global Exogenous Event Space ($\mathcal{E}$), Two-Tier Appraisal Pipeline & Zero-Allocation RingBuffer.
- [`MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Sinh-Hoc-Noi-Moi.md`](MeetingMinutes/Bien-Ban-Cuoc-Hop-Chuyen-De-Khong-Gian-Sinh-Hoc-Noi-Moi.md) — Official Minutes: Deconstruction of Somatic Homeostasis Space ($\mathcal{H}$), Dual-Rate Pipeline & 32B Blittable Engine.

## Project Rules & Playbooks (2026-10-16)
- **Quy tắc cốt tử chống thiên kiến:** [`.agents/rules/no-case-study-bias-and-basis-orthogonality.md`](.agents/rules/no-case-study-bias-and-basis-orthogonality.md) — Nghiêm cấm mang số chiều hoặc mô hình của case study cũ áp vào game mới; tách bạch tuyệt đối State $\mathcal{S}$, Action $\mathcal{A}$, Operator $\hat{\mathbb{O}}$, Boundary $\Omega$.
- **Core Base Theory (entry point, v0.3.2-draft, 2026-12-18):** [`docs/theory/Logical-Space-Base-Theory.md`](docs/theory/Logical-Space-Base-Theory.md) — Point to this file when developing a new game. Math explainer: [`docs/theory/Logical-Space-Mathematical-Foundations.md`](docs/theory/Logical-Space-Mathematical-Foundations.md). Discussion records: [`.cursor/plans/design/2026-10-24-logical-space-base-theory.md`](.cursor/plans/design/2026-10-24-logical-space-base-theory.md), [`.cursor/plans/design/2026-11-03-logical-space-critique-and-study.md`](.cursor/plans/design/2026-11-03-logical-space-critique-and-study.md) (phản biện H1–H6, lộ trình nghiên cứu).
- **Universal Playbook (Base Theory):** [`.cursor/playbooks/playbook-decompose-game-to-logical-space.md`](.cursor/playbooks/playbook-decompose-game-to-logical-space.md) — Playbook v3.64, thang basis (AG-6), sandbox bao trùm level (mục 2B), từ không gian sang việc phát triển (mục 2C), chỉnh luật điều khiển trên bản chơi được (mục 2D) và quy trình 13 bước phân rã game thành Không Gian Logic, kèm cổng kiểm định P2–P7 (P7 cổng người chơi) và 9 cạm bẫy bản thể.
- **Bump_Hero exploration:** [`docs/explorations/bump-hero-logical-space/README.md`](docs/explorations/bump-hero-logical-space/README.md) — First-pass decomposition from source.

## Current project purpose (2026-10-04)

The owner defines the core project as a theory of **logical space for game design**: derive coherent rules, gameplay and progression from an initial game idea. Psychological dynamics and Forest_Bloom are case studies. Fourier-style decomposition/reconstruction is currently an analogy, not a proven transform. See [approved correction scope](docs/superpowers/specs/2026-10-04-project-corrections-design.md) and [correction register](docs/superpowers/specs/2026-10-04-project-correction-register.md).

