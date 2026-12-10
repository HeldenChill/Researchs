# 01 — Basis and operators

The unit of analysis is a configured signal-processing system, optionally paired with an input. Primitive status is relative to the modeling scope and the admitted wiring operations.

## Vocabulary

| ID | Kind | Meaning | Source |
| --- | --- | --- | --- |
| V-signal-d | Primitive | Integer-indexed sequence with real or complex values | [p.50] |
| V-port | Primitive | Typed endpoint for a signal | [p.62] |
| V-delay | Primitive | Unit delay; supplies memory in a realized discrete system | [p.96] |
| V-gain | Primitive | Scalar multiplication | [p.96] |
| V-adder | Primitive | Pointwise addition | [p.96] |
| V-ARMA | Composite | Difference-equation realization from delay, gain and addition with feedback | [p.92] [p.96] |
| V-signal-c | Primitive, ladder step 1 | Real-time signal domain for digitization and analog prototypes | [p.22] [p.34] |
| V-sampler | Primitive, ladder step 1 | Changes time domain from continuous to discrete using a sampling schedule | [p.34] |
| V-quantizer | Primitive, ladder step 1 | Nonlinear amplitude map into a discrete level set | [p.41] |
| V-encoder | Primitive, ladder step 1 | Maps level indices to binary words, introducing a code representation | [p.42] |
| V-rate-index | Primitive, ladder step 2 | Integer index selection or zero insertion between different rate domains | [p.236] [p.246] |
| V-rational-rate | Composite | Upsampling, filtering and downsampling | [p.250] |

## State

| Component | Stored data for one instance | Source |
| --- | --- | --- |
| S-graph | Blocks, typed connections, coefficients and external ports | [p.94] [p.96] |
| S-run | Buffered input and delay contents at the current sample when executing a realization | [p.67] [p.97] |
| S-domain | Input sequence or waveform, sampling periods, quantization levels and code configuration where applicable | [p.34] [p.41] [p.42] [p.236] |

## Operators

Configuration operators create or change the represented system. Execution operators advance an instantiated system. Their operands describe the operation without introducing a learner action space.

| ID | Signature and effect | Source |
| --- | --- | --- |
| O-series | System × System → System, connect output to input | [p.66] [p.98] |
| O-parallel | System × System → System, share input and add outputs | [p.66] [p.99] |
| O-feedback | System × System → System, close a well-posed feedback connection | [p.92] [p.96] |
| O-step | Run state × Input sample → Run state, advance delay contents under the configured recurrence | [p.67] [p.97] |
| O-realize | System × Realization choice → System, rewrite a realization subject to equivalence conditions | [p.96] [p.102] [p.256] |
| O-sample | Waveform × Sampling schedule → Signal instance | [p.34] [p.40] |
| O-quantize | Signal instance × Level map → Signal instance | [p.41] |
| O-encode | Quantized instance × Code map → Encoded instance | [p.42] |
| O-down | Signal instance × Integer factor → Signal instance, select samples | [p.236] |
| O-up | Signal instance × Integer factor → Signal instance, insert zeros | [p.246] |

## Derived values

| ID | From the represented instance | Source |
| --- | --- | --- |
| D-impulse | Impulse response h(n), under the stated initial conditions | [p.67] [p.70] |
| D-convolve | LTI output by convolution of input with impulse response | [p.70] |
| D-z | Z transform and ROC of a sequence, or transfer function H(z) and its poles and zeros under the appropriate conditions | [p.75] [p.83] |
| D-inverse-z | Recover a sequence from a transform with its ROC | [p.80] |
| D-dtft | DTFT and LTI frequency response where defined | [p.87] [p.89] |
| D-properties | Linearity, time invariance, causality and BIBO stability predicates | [p.63] [p.73] |
| D-coeff-error | Response changes attributable to finite-precision coefficients | [p.105] |
| D-design | Candidate coefficients or realizations synthesized from specifications and method parameters | [p.144] [p.154] [p.186] [p.225] |
| D-rate-spectrum | Spectral replication or aliasing computed for rate-changing operations | [p.241] [p.246] |

## Boundary

| ID | Constraint and scope | Source |
| --- | --- | --- |
| B-LTI | Superposition and shift invariance define the LTI subclass and justify impulse-response convolution | [p.67] [p.70] |
| B-causal | A causal LTI instance has zero impulse response at negative indices | [p.63] [p.70] |
| B-BIBO | Discrete LTI BIBO stability requires absolute summability of the impulse response | [p.73] |
| B-ROC | A Z-domain response must carry convergence information when interpreting sequences. DTFT by evaluation requires the unit circle in the ROC | [p.75] [p.80] [p.89] |
| B-sampling | Bandwidth and sampling rate constrain alias-free reconstruction of bandlimited inputs | [p.34] [p.40] |
| B-design | A design candidate is acceptable only relative to its specified bands, deviation bounds and method constraints | [p.111] [p.183] [p.223] |
| B-rate | Bandwidth restrictions and filtering govern aliasing and imaging in composed rate changes | [p.241] [p.246] [p.250] |

## Observation Y

Plot samples, impulse responses and frequency responses from the instance and its derived quantities. The display can hide phase or other information depending on the chosen plot. [p.51] [p.70] [p.88]

```mermaid
flowchart LR
    V[Vocabulary] --> O[Operators]
    S[Current state] --> O
    O --> N[Next state]
    S --> D[Derived quantities]
    D --> Y[Plots]
```

## Reclassifications

- Convolution, Z transform and DTFT are derived computations in this model. Running a calculation leaves the configured instance intact. [p.70] [p.75] [p.87]
- A gain coefficient belongs to S-graph. A gain block belongs to the vocabulary. [p.94]
- Window selection, approximation order and a frequency mask are method inputs or acceptance conditions. Candidate coefficients become configuration when installed. [p.119] [p.186] [p.223]
- Polyphase decomposition is an equivalent realization built by rearranging discrete filtering and rate operations. [p.256]

