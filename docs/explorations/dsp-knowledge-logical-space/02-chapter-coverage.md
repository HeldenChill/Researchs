# 02 — Chapter coverage

Coverage traces textbook topics to model IDs. Inverse design is traced to a candidate computation and acceptance boundary. See the gap register for the limits of that treatment.

## Basis growth

1. Digitization adds V-signal-c, V-sampler, V-quantizer and V-encoder. The Chapter 3–4 graph has discrete time and scalar arithmetic; it needs a continuous domain, a domain crossing, nonlinear level selection and a coded output type to express Chapter 2.
2. Multirate adds V-rate-index. Equal-rate wiring has no operation that changes the meaning of a sample index. Integer up/down operations extend that model. A rational converter and its polyphase realization are built from the extended vocabulary.

| Chapter and section | Model IDs | New primitive and why | Source |
| --- | --- | --- | --- |
| 1.1–1.4 Signals, systems and applications | V-signal-c, V-signal-d, V-port, S-graph | Yes. Continuous signals share step 1 with digitization | [p.22] [p.25] [p.26] |
| 2.1–2.3 Digitization and physical sampling | V-signal-c, V-sampler, O-sample, B-sampling | Yes. Continuous waveform and continuous-to-discrete sampling | [p.32] [p.34] [p.40] |
| 2.4–2.6 Quantization and binary representation | V-quantizer, V-encoder, O-quantize, O-encode, S-domain | Yes. Level map and coded output | [p.41] [p.42] [p.44] |
| 3.1–3.2 Discrete signals and arithmetic | V-signal-d, V-adder, V-gain, S-domain | No. Sequence arithmetic and classifications use the baseline | [p.48] [p.50] [p.58] |
| 3.3 Discrete systems and connections | V-port, O-series, O-parallel, D-properties | No. Reuse baseline typed wiring | [p.61] [p.63] [p.66] |
| 3.4 LTI systems and convolution | O-step, D-impulse, D-convolve, B-LTI, B-causal, B-BIBO | No. Properties and analysis of existing systems | [p.67] [p.70] [p.73] |
| 3.5–3.7 Z transform and DTFT | D-z, D-inverse-z, D-dtft, B-ROC | No. Derived representations and convergence conditions | [p.75] [p.80] [p.83] [p.87] [p.89] |
| 4.1–4.3 ARMA and direct forms | V-ARMA, V-delay, V-gain, V-adder, O-feedback, O-realize | No. These are the defining constructions of the baseline | [p.92] [p.94] [p.96] |
| 4.4–4.6 Cascade, parallel, folded MA and coefficient precision | O-series, O-parallel, O-realize, D-coeff-error | No. Equivalent wiring and coefficient perturbation analysis | [p.98] [p.99] [p.102] [p.105] |
| 5.1 Analog prototypes and band transforms | V-signal-c, D-design, B-design | No additional primitive. Analog response is used as a design intermediate | [p.111] [p.119] [p.127] |
| 5.2–5.3 Invariant response and bilinear design | D-impulse, D-z, D-design, B-design | No. Produce candidates for the existing realization vocabulary | [p.144] [p.148] [p.154] [p.156] |
| 5.4–5.6 Band-selective IIR designs | D-design, B-design, O-realize | No. Design specification changes while the realization vocabulary holds | [p.168] [p.174] [p.176] |
| 6.1 Ideal response and windows | D-impulse, D-design, B-design, V-ARMA | No. FIR is the nonrecursive subset of the realization family | [p.183] [p.186] [p.204] [p.209] |
| 6.2 Frequency sampling | D-design, D-dtft, B-design | No. Desired frequency samples constrain coefficient derivation | [p.213] |
| 6.3 Parks–McClellan | D-design, B-design | No. Minimax search yields implementable coefficients | [p.216] [p.223] [p.225] |
| 7.1–7.2 Downsampling and upsampling | V-rate-index, O-down, O-up, D-rate-spectrum, B-rate | Yes. Rate-index mapping extends equal-rate wiring | [p.236] [p.241] [p.246] |
| 7.3–7.5 Rational conversion and polyphase | V-rational-rate, O-realize, O-series, B-rate | No. Composition and equivalent realization | [p.250] [p.256] [p.260] |

Citations checked: 5/5 ok. Rendered PDF pages 22, 34, 41, 213 and 225. Their printed footers were 1, 13, 20, 192 and 204. The sampled pages cover the introductory signal definition, sampling, quantization, frequency sampling and Parks–McClellan design.

