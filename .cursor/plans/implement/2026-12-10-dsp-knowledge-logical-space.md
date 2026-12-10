# DSP Knowledge as Logical Space — Implementation Plan

> **For agentic workers:** execute inline with superpowers:executing-plans (project rule bans subagent-driven-development). Implement tasks in order. Tick a box only when observed; otherwise write PENDING with reason. If a check fails, STOP and report — never weaken a check to pass.

**Goal:** Pass 1 of the DSP exploration: decompose the textbook into basis, state, operators and boundary, prove chapter coverage, and record theory gaps. Pass 2 (learner layer) is out of scope except a stub.

**Architecture:** Paper-only exploration under `docs/explorations/dsp-knowledge-logical-space/`. Book read via `pdftotext` (prose) and PyMuPDF page images (math, figures). Each doc cites PDF pages; no copied text.

**Tech stack:** Markdown + Mermaid; `pdftotext` (`/mingw64/bin`), PyMuPDF 2.2 run as `python -E -P`.

**Spec:** [.cursor/plans/design/2026-12-10-dsp-knowledge-logical-space.md](../design/2026-12-10-dsp-knowledge-logical-space.md)

## Global Constraints

- PDF: `docs/explorations/dsp-knowledge-logical-space/giao-trinh-xu-ly-tin-hieu-so-nguyen-linh-trung-tran-duc-tan-huynh-huu-tue-uet-974.pdf`; PDF page = printed page + 21. Never commit the PDF or rendered images.
- Cite as `[p.N]` = PDF page. No passage over one sentence quoted from the book.
- Docs in English. Mermaid labels avoid `()`, `->`, `=>`, `==`, `<>`, `#` (rule mermaid-diagrams.md).
- No psychology terms, no imported axis counts (anti-case-study rule).
- Derived values (h(n), H(z), poles/zeros, ROC, frequency response, stability, causality) are never listed as state.
- Core theory files (`docs/theory/*`, playbook) untouched; proposed changes go in the gap register only.
- Branch `explore/dsp-knowledge`; commit only when owner asks. Renders go to the session scratchpad.

## Review Focus

1. A chapter that silently needs a new primitive → must appear as a ladder step in coverage + gap register (Task 3 check).
2. Derived value slipping into state table → grep check (Task 2).
3. Design-chapter content (ch 5–6) as "inverse problem" may not fit operator model at all → gap register must take a fit/bend/break verdict, not skip (Task 4).
4. Wrong page refs from the +21 offset → spot-check 5 citations by rendering (Task 3).
5. Mermaid parse failures in Cursor → forbidden-char grep (every task).

---

### Task 0: Setup and baseline

**Files:** Create `docs/explorations/dsp-knowledge-logical-space/README.md`

- [x] Create branch: `git checkout -b explore/dsp-knowledge` (created from `main` with the pre-existing DSP edits carried forward).
- [x] Verify tools: `pdftotext -v` prints version; `python -E -P -c "import pymupdf;print(pymupdf.__version__)"` prints `2.2`.
- [x] Verify offset: render PDF page 41, confirm printed footer `20` and "2.4 Lượng tử hóa".
- [x] Write hub README: purpose (G1–G3), source citation (no path to Downloads in public sense is fine — local note only), status table of files 01–04, decisions table starting `DSP-1: approach A (2026-12-10)`, link to spec and plan.
- [x] Check: `grep -c "DSP-1" README.md` ≥ 1.

### Task 1: Read ch 3–4, draft vocabulary and operators

**Files:** Create `.../01-basis-and-operators.md`

**Produces:** stable IDs used by later tasks — vocabulary `V-*` (e.g. `V-delay`, `V-gain`, `V-adder`, `V-sampler`, `V-quantizer`, `V-signal-d`, `V-signal-c`), operators `O-*` (e.g. `O-series`, `O-parallel`, `O-feedback`, `O-sample`, `O-quantize`, `O-convolve`, `O-ztransform`, `O-dtft`, `O-down`, `O-up`), derived `D-*`, boundary `B-*`. Final ID set decided by reading, not by this list.

- [x] Read ch 3 [p.48–89] and ch 4 [p.92–110 approx]; images for equation-dense pages.
- [x] Write sections: Vocabulary table (ID, meaning, page), State (what one instance holds), Operators table (ID, signature S×…→S, page), Derived values table, Boundary table (theorem as constraint, page), Observation Y (plots).
- [x] Mermaid flowchart: V and S into O, O to next S, derived D from S, Y from D.
- [x] Check: every table row has `[p.N]`. Grep state section contains none of `H(z)`, `h(n)`, `pole`, `ROC`, `stable`.

### Task 2: Ontology audit

**Files:** Modify `01-basis-and-operators.md`

- [x] For each operator: is it truly S×A→S, or a config/parameter, or a derived computation? Move misfiled items (category-mistake rule) and note each move in a "Reclassifications" list.
- [x] Minimality: for each V item, can it be built from others? (e.g. FIR = series of delay/gain/adder). Mark primitive vs composite.
- [x] Check: Reclassifications list exists (may say "none, checked"); every V row marked primitive/composite.

### Task 3: Chapter coverage trace

**Files:** Create `.../02-chapter-coverage.md`; modify `01-...` if basis grows

- [x] Read ch 2 [p.32–46], 7 [p.236–262], 5 [p.111–180], 6 [p.183–235], 1 [p.22–31]. Page ranges from contents +21; correct them if off.
- [x] Per chapter table: section → IDs used → new primitive? (Y/N, why) → page.
- [x] Any new primitive: add to `01` with tag `ladder step k`, and list it at top of `02` under "Basis growth".
- [x] Spot-check 5 random citations by rendering; log result line `Citations checked: 5/5 ok` (or fixes).
- [x] Check: all 7 chapters present; "Basis growth" section exists (may be empty with "checked").

### Task 4: Gap register

**Files:** Create `.../03-gap-register.md`

- [x] One row per core term (V, S, A, O, Ω, Y, derived, ladder, detector/interestingness): verdict `fits` / `bends` / `breaks`, evidence (IDs, pages), proposed theory change (or none).
- [x] Must cover: absence of A in pass 1; design chapters as inverse problems; theorems as Ω; whether "emergence" exists in knowledge (e.g. filters nobody enumerated from composition).
- [x] Section "Proposed AG candidates" — proposals only, owner decides.
- [x] Check: every core term has a verdict; no edits under `docs/theory/` (`git diff --stat docs/theory` empty).

### Task 5: Study notes view + learner stub

**Files:** Modify `README.md`; create `.../04-learner-layer.md`

- [x] README "Study path": ordered list of concepts, each line = concept → IDs → page, built from 01–02 (serves G2).
- [x] `04` stub: pass 2 hypotheses (A = wiring blocks, Ω = spec mask, Y = live plots), marked "not started, own owner gate".
- [x] Check: forbidden mermaid chars grep over folder returns nothing inside mermaid blocks.

### Task 6: Wrap-up (owner checklist)

- [x] Update hub status table; tick Review Focus items with evidence.
- [x] Memory: session file, external MEMORY index and CLAUDE.md updated.
- [x] Report to owner: basis size, basis growth steps, gap verdict counts, AG candidates. Commit only on owner GO.


## Verification record

- Coverage identifies ladder steps 1 and 2 and the gap register audits the ladder.
- The State section passed the derived-value search.
- The gap register gives inverse synthesis a bends verdict, with citations to Chapters 5 and 6.
- Five sampled citations were rendered and checked against their printed footers and topics.
- Mermaid node labels passed the forbidden-character check. Markdown links and model ID references resolved.
