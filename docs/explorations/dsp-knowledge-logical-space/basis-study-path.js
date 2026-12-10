const dspStudyPath = [
  {
    title: 'Record a sound',
    context: 'A microphone traces a sound. Follow what happens when a recorder chooses when to read it, which values it can store, and how it writes those values.',
    ids: ['V-signal-c', 'V-port', 'V-sampler', 'V-signal-d', 'O-sample', 'V-quantizer', 'O-quantize', 'V-encoder', 'O-encode', 'S-domain', 'B-sampling'],
  },
  {
    title: 'Build an echo',
    context: 'Two sounds arrive at ticks 0 and 1 with values 2 and 3. Keep that clock in view. An echo adds a delayed copy of each sound to whatever arrives now.',
    ids: ['V-delay', 'S-run', 'V-gain', 'V-adder', 'S-graph', 'O-series', 'O-parallel', 'O-step', 'O-realize'],
  },
  {
    title: 'Predict the echo',
    context: 'Send one pulse into the echo circuit. Its response gives you a pattern you can copy, scale, and shift to predict what happens to a longer input.',
    ids: ['D-impulse', 'B-LTI', 'D-convolve', 'D-properties', 'B-causal'],
  },
  {
    title: 'Analyze and tune a filter',
    context: 'The short echo remembers the previous input. Feed half of the previous output back to the adder and a single pulse leaves a longer trail. Compare these two circuits as you work.',
    ids: ['O-feedback', 'V-ARMA', 'B-BIBO', 'D-z', 'B-ROC', 'D-inverse-z', 'D-dtft', 'D-design', 'D-coeff-error', 'B-design'],
  },
  {
    title: 'Change the recording clock',
    context: 'Use one time axis for the old and new recordings. Follow which readings survive, which times need estimates, and what can happen to a fast tone.',
    ids: ['V-rate-index', 'O-up', 'O-down', 'V-rational-rate', 'D-rate-spectrum', 'B-rate'],
  },
];
