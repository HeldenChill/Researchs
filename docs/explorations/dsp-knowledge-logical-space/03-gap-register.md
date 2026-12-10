# 03 — Gap register

| Core term | Verdict | Evidence | Proposed change |
| --- | --- | --- | --- |
| V | fits | V-delay, V-gain and V-adder compose V-ARMA. Domain and rate extensions have explicit triggers. [p.94] [p.236] | None |
| S | fits | S-graph captures configuration and S-run captures execution memory. [p.94] [p.97] | None |
| A | bends | The pass models a configured artifact, with O-step driven by input samples. Learner choices are deferred. [p.67] [p.97] | Allow a knowledge-only pass with an uninstantiated A. |
| O | bends | O-series and O-step act forward. Invariant-response, bilinear, window and minimax design begin with a target and propose a candidate. D-design keeps synthesis separate until a realization is selected. [p.66] [p.144] [p.154] [p.186] [p.223] | Describe inverse synthesis as a relation from specification to candidate configurations, with feasibility and multiplicity. |
| Ω | bends | B-BIBO constrains a stable subclass and B-ROC constrains interpretation. B-design imposes a selected target. [p.73] [p.80] [p.223] | Distinguish theorem preconditions and subclass membership from chosen design requirements. |
| Y | fits | Time and frequency plots display selected properties of signals or realized systems. [p.51] [p.88] | None |
| Derived | fits | D-impulse, D-z and D-dtft are computed with declared conditions from the source signal or system. [p.70] [p.75] [p.87] | None |
| Ladder | fits | Chapter 2 adds signal-domain, amplitude and coding operations. Chapter 7 adds rate-index operations. [p.34] [p.41] [p.42] [p.236] | None |
| Detector / interestingness | bends | A spectral mask detects specification fit. Cascades can produce responses absent from an explored catalog, but catalog-relative novelty and predictive surprise require separately specified tests. The source demonstrates composition and minimax fit. [p.98] [p.223] | Separate specification fit from any novelty detector and name the reference catalog if novelty is measured. |

## Proposed AG candidates

- **Knowledge-only pass.** A can remain uninstantiated while a domain model is constructed. A later learner model supplies its own actions and observations.
- **Inverse synthesis.** Document the specification-to-candidates relation and an explicit selection or installation step. A feasible set may be empty or contain multiple candidates.
- **Boundary scope.** Record what each theorem or constraint governs, including preconditions for a representation, subclass membership, and acceptance of a candidate.
- **Detector purpose.** Keep response-mask fit and catalog-relative novelty as distinct measurements. A newly observed composite response alone gives no evidence of emergence beyond the declared reference catalog.

These are proposals for owner review.
