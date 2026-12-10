# DSP Knowledge as Logical Space — Exploration Design

**Date:** 2026-12-10 · **Status:** approved by owner 2026-12-10 · **Hub:** [docs/explorations/dsp-knowledge-logical-space/README.md](../../../docs/explorations/dsp-knowledge-logical-space/README.md)

**Source:** *Giáo trình Xử lý tín hiệu số* (Nguyễn Linh Trung, Trần Đức Tân, Huỳnh Hữu Tuệ, ĐHCN–ĐHQGHN, 2012), 269 PDF pages, local copy `docs/explorations/dsp-knowledge-logical-space/giao-trinh-xu-ly-tin-hieu-so-nguyen-linh-trung-tran-duc-tan-huynh-huu-tue-uet-974.pdf` (not committed: copyrighted; we cite pages, never copy text). PDF page = printed page + 21.

---

## 1. Intent

First non-game case for the Logical Space theory (core v0.3.1). Owner wants all three:

| Goal | Success looks like |
|---|---|
| G1 Generality test | A gap register: where the core model ⟨V, S, A, O, Ω, Y⟩ fits, bends, or breaks on a body of knowledge |
| G2 Learn DSP | Decomposition docs the owner can study from: each concept traced to basis + operators |
| G3 Learning game | A learner layer (rung) on the same basis: actions, boundary, observation; prototype later |

## 2. Approach (owner pick A, 2026-12-10)

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| **A** | Knowledge first: decompose DSP into basis/operators (pass 1), then add learner layer (pass 2) | Game comes later; one decomposition serves all 3 goals | **Picked** |
| B | Game first, extract basis on demand | Fast playable; weak theory test (covers a slice) | Rejected |
| C | Both in parallel | Coverage, but game built on unsettled basis | Rejected |

```mermaid
flowchart LR
    Book["Textbook 7 chapters"] --> P1["Pass 1: knowledge decomposition"]
    P1 --> Basis["Basis V, state S, operators O"]
    P1 --> Gaps["Gap register G1"]
    Basis --> Study["Study notes G2"]
    Basis --> P2["Pass 2: learner layer"]
    P2 --> Game["Game spec G3: A, Omega, Y"]
    Game --> Proto["Prototype, later gate"]
```

## 3. Pass 1 — Knowledge decomposition

Follow the playbook (v3.6) steps, mapped to knowledge:

| Core term | Pass 1 reading (hypothesis, to test) |
|---|---|
| V vocabulary | Primitive types: signal (continuous, discrete), elementary blocks (unit delay z⁻¹, gain, adder, sampler, quantizer) |
| S state | A concrete signal x(n) / system instance (block graph + coefficients) |
| O operators | Composition (series, parallel, feedback), sampling, quantization, convolution, transforms (Z, DTFT), rate change (↓M, ↑L) |
| Derived values | Impulse response h(n), H(z), poles/zeros, ROC, frequency response, stability, causality — computed, not state |
| A actions | None in pass 1 → expected gap |
| Ω boundary | Theorems as constraints: Nyquist, stability ⇔ poles in unit circle, causality ⇔ ROC |
| Y observation | Plots: time waveform, spectrum, pole-zero map |

**Coverage test (the G1 core claim):** the basis must rebuild every chapter without per-chapter new primitives:

| Ch | Topic | Expected rebuild |
|---|---|---|
| 1 | Intro | Signal, system types |
| 2 | Digitization | sampler + quantizer operators, Nyquist boundary |
| 3 | Discrete signals and systems, LTI, Z, DTFT | composition + convolution + transforms |
| 4 | Filter structures ARMA | graphs of delay/gain/adder — near-basis already in book |
| 5 | IIR design | design = inverse problem over basis (spec → coefficients) |
| 6 | FIR design (window, freq sampling, Parks-McClellan) | same, FIR subspace |
| 7 | Multirate | ↓M, ↑L added as operators; polyphase = rewrite rule |

Any chapter needing a new primitive is logged as a ladder step (basis grows) with reason, not hidden.

**Anti-case-study rule:** no psychology terms, no imported axis counts. Basis size comes from the book.

## 4. Pass 2 — Learner layer (after pass 1)

Hypothesis: wiring blocks = A; target response / spec mask = Ω; live plots = Y; puzzle levels per chapter. Designed only after pass 1 closes; its own owner gate.

## 5. Deliverables

| File | Content |
|---|---|
| `docs/explorations/dsp-knowledge-logical-space/README.md` | Hub, status, decisions DSP-n |
| `.../01-basis-and-operators.md` | Pass 1 decomposition with mermaid |
| `.../02-chapter-coverage.md` | Per-chapter rebuild trace, page refs |
| `.../03-gap-register.md` | Where theory fits/bends/breaks (G1) |
| `.../04-learner-layer.md` | Pass 2, later |

## 6. Goals, non-goals, anti-goals

- **Non-goals:** summarizing the book; teaching all of DSP in prose; prototype code in pass 1; changing the core theory without owner AG decision.
- **Anti-goals:** forcing DSP to fit (hiding breaks); treating derived values (H(z), stability) as state; copying textbook text.

## 7. Builder's calls (marked as Claude's)

- Read method: text via `pdftotext` for prose, PyMuPDF page images for math/figures (run with `python -E -P`).
- Order: ch 3–4 first (densest basis), then 2, 7, 5–6, 1.
- Gap findings recorded as proposed theory changes; core files untouched until owner approves an AG.
- Paper only; commit on branch `explore/dsp-knowledge` only when owner asks.
