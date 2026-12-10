# DSP Knowledge as Logical Space

[Open the HTML study notebook](study-overview.html) · [Open the local textbook PDF](giao-trinh-xu-ly-tin-hieu-so-nguyen-linh-trung-tran-duc-tan-huynh-huu-tue-uet-974.pdf)

This exploration tests Logical Space on a non-game domain (G1), creates a path for studying digital signal processing (G2), and prepares a foundation for a DSP learning game (G3).

Source. Nguyễn Linh Trung, Trần Đức Tân, and Huỳnh Hữu Tuệ, *Giáo trình Xử lý tín hiệu số*, ĐHCN–ĐHQGHN, 2012. References in the form [p.N] refer to PDF pages. Add 21 to the printed page number.

| File | Status |
| --- | --- |
| [01 — Basis and operators](01-basis-and-operators.md) | Drafted and audited |
| [02 — Chapter coverage](02-chapter-coverage.md) | Seven chapters traced |
| [03 — Gap register](03-gap-register.md) | Proposals for review |
| [04 — Learner layer](04-learner-layer.md) | Stub, owner gate pending |

| Decision | Date | Scope |
| --- | --- | --- |
| DSP-1 | 2026-12-10 | Approach A. Model DSP knowledge first and add the learner layer in a later pass. |

[Approved design](../../../.cursor/plans/design/2026-12-10-dsp-knowledge-logical-space.md) · [Implementation plan](../../../.cursor/plans/implement/2026-12-10-dsp-knowledge-logical-space.md)

## Study path

1. Sequences, simple arithmetic and signal classes → V-signal-d, V-adder, V-gain → [p.50] [p.58].
2. LTI systems, impulse response and convolution → B-LTI, D-impulse, D-convolve → [p.67] [p.70].
3. Z transform, convergence and frequency response → D-z, B-ROC, D-dtft → [p.75] [p.87] [p.89].
4. Difference equations and equivalent realizations → V-ARMA, V-delay, O-realize → [p.92] [p.94] [p.96].
5. Sampling, quantization and encoding → O-sample, O-quantize, O-encode → [p.34] [p.41] [p.42].
6. IIR candidate synthesis → D-design, B-design → [p.144] [p.154].
7. FIR windows, frequency sampling and minimax design → D-design, B-design → [p.186] [p.213] [p.223].
8. Integer and rational rate changes and polyphase → O-down, O-up, V-rational-rate, O-realize → [p.236] [p.246] [p.250] [p.256].
