# Session 2026-12-10: DSP knowledge as Logical Space and the study notebook

Owner used English, caveman mode. First **non-game** case for the theory (core v0.3.1).

## Resume here

- Continue refining **Pass 1 for a first-time learner**. The owner had prior DSP knowledge and supplied context that a beginner would lack. Start with a concrete situation and a question the learner can understand, expose prerequisites one at a time, let the learner predict and check an outcome, then name and define the idea and state what it lets them do. Show explicitly when a signal, circuit, clock, or representation changes.
- The owner's **80/20 hypothesis** is that understanding the basis and operators can give much of the conceptual knowledge, with much of the remaining work in applying them to real problems. This is a heuristic. A proposed transfer check is whether a learner can select and combine concepts, state assumptions and trade-offs, and explain how to verify a solution to an unfamiliar problem, such as removing an echo with unknown delay and gain.

- Pass 1 is documented in [the exploration hub](../docs/explorations/dsp-knowledge-logical-space/README.md). Seven chapters traced, five rendered citations checked. Vocabulary has 10 primitives and two composites. Ladder steps add digitization and multirate operations.
- [Gap register](../docs/explorations/dsp-knowledge-logical-space/03-gap-register.md) records five fits and four bends. Proposed AG candidates cover a knowledge-only pass, inverse synthesis, boundary scope and detector purpose.
- [Implementation plan](../.cursor/plans/implement/2026-12-10-dsp-knowledge-logical-space.md) and [approved design](../.cursor/plans/design/2026-12-10-dsp-knowledge-logical-space.md) remain in the working tree.
- Open [the local study notebook](../docs/explorations/dsp-knowledge-logical-space/study-overview.html#model). The owner accepted the current presentation after the convolution lesson was rebuilt around a one-tick echo. The HTML is a study view of the existing exploration. Changes to the Markdown do not automatically propagate to it.
- Pass 2 awaits owner approval. Branch is explore/dsp-knowledge, created from main with the existing DSP changes carried forward. Commit only when the owner asks.

## 2026-12-15: Convolution walkthrough added

The accepted echo lesson (h = [1, 1]) did not give full understanding: equal weights hid scaling and the flip. A predict-and-check dialogue worked: tails table with h = [1, ½, ¼], then `n` as the chosen "now", `k` as a walking counter and `n − k` as age. The owner's turning point: `n` stands still while `k` slides along a ruler; the formula had read as "multiply two numbers from n and k". The derivative example `[1, −1]` confused until told as a car's position and speed. The walkthrough is now a static section under the Convolution lesson in `study-overview.html`; the original lesson is unchanged. Committed as `20fd1b0` on `explore/combolands-primitives`.

Later the same day: the owner said the echo example does not show **why** convolution is needed. Proposed opening, **not yet added** to the notebook: make a bedroom recording sound like a cathedral by recording one click there. The owner then asked about impulse responses of programs, Fourier limits and linearization; that discussion led to the Combolands primitive work in [the Combolands memory](2026-12-14-combolands-logical-space-session.md). Lessons are in playbook v3.11.

## Source

*Giáo trình Xử lý tín hiệu số* (Nguyễn Linh Trung, Trần Đức Tân, Huỳnh Hữu Tuệ, ĐHCN–ĐHQGHN, 2012), 269 PDF pages, local copy at `docs/explorations/dsp-knowledge-logical-space/giao-trinh-xu-ly-tin-hieu-so-nguyen-linh-trung-tran-duc-tan-huynh-huu-tue-uet-974.pdf`. Copyrighted: cite PDF pages `[p.N]`, never copy text, never commit the PDF. **PDF page = printed page + 21** (checked on PDF p.41 = printed 20).

Chapters (printed start page): 1 Intro (1), 2 Digitization (11), 3 Discrete signals and systems, LTI, Z, DTFT (27), 4 Filter structures, ARMA (71), 5 IIR design (90), 6 FIR design: window, frequency sampling, Parks-McClellan (162), 7 Multirate (215).

## Owner decisions

| ID | Decision |
|---|---|
| DSP-0 | Goals: all three: G1 test the theory's generality, G2 learn DSP, G3 learning game |
| DSP-1 | Approach A: knowledge first (pass 1: V, S, O, Ω, derived), learner layer second (pass 2: A, Ω, Y). B (game first) and C (parallel) rejected |
| DSP-2 | Design approved; plan written |

## Study notebook decisions

- The owner asked for a single HTML study view in the style of the BlockPaint project overview. The page carries over the paper grid, sticky rail, cobalt and jade, and squared panel hierarchy. It contains the study path, basis and operators, chapter coverage, theory gaps, and learner-layer stub. The original Markdown files remain the reference for the research record.
- Moved the textbook from Downloads into the exploration folder and verified its hash. A folder-level Git ignore entry covers the exact PDF. Citations elsewhere in the notebook link to local PDF page numbers. The owner asked for self-contained explanations in **Basis and operators**, so the HTML section teaches directly and its textbook citations were removed. Source citations remain in the Markdown.
- The sidebar originally followed only URL fragments. The owner reported that wheel scrolling left the wrong section highlighted. It now follows the section at a viewport reading line, handles the end of the document and resynchronizes on resize, hash changes and page restoration.
- The notebook contains 41 concept lessons. The owner rejected the manual **Show next step** control, identical before/after plots, and rows of labeled boxes. Selecting a concept now plays its stages automatically. Selection cancels the previous scene. Important results remain visible, and reduced-motion mode shows the worked outcome without waiting for animation.
- After the boxes were removed, 23 text-only concepts received new plots, routed signal diagrams, number lines, convergence-region drawings or staged equations. The owner then rejected crowded graphs made from prose labels and slanted arrows. Thirteen flow graphs across seven concepts were redrawn with compact math labels, rounded right-angle paths, explicit sum/delay symbols and equations. Later feedback and convolution revisions used the same convention. Flow graphs render as local SVG, with copyable Mermaid source. The study notebook keeps its HTML and both scripts together.

## Worked examples that resolved specific misunderstandings

| Lesson | What was unclear | Current explanation |
|---|---|---|
| Discrete signal | Two identical before/after plots gave no reason to look at either. | A temperature log distinguishes the tick index from the measured value. One plot highlights x[2] = 2 and marks the gap at 2.5, where the discrete sequence has no recorded sample. |
| ARMA | The three bare weights looked as if they came from the input values. | State that 1, 0.5 and 0.25 are chosen coefficients for the demo. Signals move through the gains, the adder and memory over two ticks. Output 5 is reused to produce 3.75 on the next tick. Real coefficients can come from response specifications or data. |
| Rational rate change | A list of upsample, filter and downsample labels did not show what any step did. | Put the six original readings, 18 grid positions, filtered estimates and nine output readings on the same second. The close-up follows a new tick at about 111 ms between old ticks at 0 and 167 ms and reads about 2.77 from the reconstructed curve. Show inserted zeros as placeholders. |
| Step the system | Slanted arrows and prose labels hid the read-before-write order. | Show y[n] = x[n] + s[n] = 5 + 2 = 7 first, then s[n+1] = x[n] = 5 on a separate aligned graph. |
| Feedback connection | An abstract loop followed a numerical diagram where the old and new outputs were both 4. | Use the same layout across two numeric ticks. Start with stored 2 and input 3 to produce 4. Carry 4 into memory, then combine its contribution of 2 with new input 1 to produce 3. |
| Convolution | Plots of shifted copies assumed the reader already knew what the copies represented. | Use an equal-weight one-tick echo on one time table. The new sound 3 and previous sound 2 coincide at tick 1, giving 5. At tick 2, input is zero but the echo is 3. End with y[n] = x[n] + x[n−1] and explain how general convolution changes the weights and number of terms. The owner asked to leave this version as it is. |

## Claude's calls (owner can override)

Docs in English; read chapters 3 and 4 first; derived values (h(n), H(z), poles, ROC, stability, causality) are never state; theorems act as Ω; gap findings are proposals only, core theory untouched until an AG decision.

## Tooling learned

PDF reading: see auto-memory `pdf-reading-on-this-machine`. In short: `pdftotext` for prose, PyMuPDF images (`python -E -P`) for math and figures.

Notebook files: [HTML layout and navigation](../docs/explorations/dsp-knowledge-logical-space/study-overview.html), [lesson examples and playback](../docs/explorations/dsp-knowledge-logical-space/basis-lessons.js), and [process scenes and signal-flow renderer](../docs/explorations/dsp-knowledge-logical-space/basis-process-scenes.js). Animation-basics and frontend-design informed staging and layout. Motion Canvas timing patterns informed the native browser implementation. Motion Canvas Agent requires a running editor, so verification used headless Chrome and screenshots instead.

Verification observed during the session: seven chapter traces, five rendered citation spot-checks, 209 initial HTML links checked, all three moving-average settings, six scroll transitions, all 41 lesson entries, all 23 replacement scene sets, and 13 flow diagrams with equations and Mermaid source at the flow rewrite checkpoint. Later targeted checks covered both ticks and the memory transfer in Feedback connection, and the three convolution sums, autoplay and reduced motion. Browser checks exercised behavior. The owner’s feedback identified which explanations still needed work.

## Playbook

v3.7 added five DSP modeling lessons to section 4. v3.8 added the first notebook lessons. [v3.9](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#4-bài-học-kinh-nghiệm-tích-lũy) adds first-time learner context, definitions and payoff, explicit example transitions, optional playback, and the transfer hypothesis.

## Follow-up refinements and teaching decisions

- The initial Z-transform rewrite moved an echo by one tick but still jumped from samples to complex evaluation. The owner identified context loss across the whole section. The [study path](../docs/explorations/dsp-knowledge-logical-space/basis-study-path.js) now orders 41 lessons into five chapters: record a sound, build an echo, predict the echo, analyze and tune a filter, and change the recording clock. Previous/Next and table shortcuts support both guided reading and lookup. All 41 have a [definition and “Why it matters” callout](../docs/explorations/dsp-knowledge-logical-space/basis-definitions.js) above a separate worked example. The shared layout covers all lessons. The echo and transform chain received the most substantial scene revisions, and other scenes still need a beginner walkthrough.
- The impulse-response discussion exposed the core teaching gap. The owner understood once it was framed as **one test that captures the input–output behavior of an LTI system at rest**. The diagram is a particular system. The unit impulse is its input `[1,0,0,…]`. The response is its whole output sequence, with `h[n]` the value at tick n. In the short echo, one pulse gives `[1,1,0,…]`. Scale a copy by 2 at tick 0, place a copy scaled by 3 at tick 1, and add overlaps to predict `[2,5,3]`. The callout defines the idea and explains its predictive payoff before the separately labeled example. The next teaching refinement is to give a newcomer enough context to discover that payoff before expecting the formal label to carry meaning.
- The Z lesson now marks the change from a short echo that remembers the previous **input** to a repeating echo that feeds back the previous **output**. The return gain 0.5 is chosen and displayed before the pulse. New input enters at full strength. With zero initial memory, tick-by-tick output is `[1,½,¼,…]` because every trip adds another multiplication by 0.5. This defines the circuit’s pulse response before the transform is applied.
- [MIT Signals and Systems, Lecture 22](https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/b3b5ec728db307c90d13c1eb330434a0_MITRES_6_007S11_lec22.pdf) supplied the probe motivation. For an exponential probe `z^n`, a one-tick delay scales the entire probe by `z^-1`. The lesson shows the original and delayed doubling probes, then puts the circuit response and probe factor on separate rows. At delay 2 with z = 2, the circuit contributes ¼ and the probe delay contributes ¼, so the term is 1/16. Sum over delays for the whole transform. At z = ½, every weighted term is 1 and the sum keeps growing, motivating ROC. Frequency response compares steady and alternating inputs after explicitly changing the short echo to a two-tap average.
- The owner asked to remove staged opening, then reported playback missing when motion was disabled entirely. Final behavior shows every lesson in full by default, with **Play animation** and **Show full lesson** controls. Playback respects reduced motion and switching views cancels the old run. The external `D:/Projects/MotionCanvas/my-animation` project supplied examples of staged reveals, synchronized changes and deliberate holds. The notebook uses its existing browser player.
- Checks covered 41 unique lesson IDs and all definition/payoff pairs, browser rendering across 41 lessons at the earlier chapter reorganization checkpoint, impulse scale/shift/sum, Z probe factors and weighted terms, and browser playback and full-view restoration across seven representative lessons. The owner’s questions revealed teaching gaps those checks could not detect. No cold-learner transfer test has been run.

