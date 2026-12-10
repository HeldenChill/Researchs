// Define the concept before the example, then explain what the concept lets you do.
const dspDefinitions = {
  'V-signal-c': [
    'A continuous-time signal gives a value at every time in its domain, including times between clock ticks.',
    'A sampler can take a reading anywhere on this time axis. Changing the clock changes which values it records.',
  ],
  'V-port': [
    'A port is an input or output of a block. Its type describes what can pass through it, such as a continuous waveform or a sequence of samples.',
    'Port types tell you where a conversion is needed. For example, a sampler lets a continuous waveform feed a discrete filter.',
  ],
  'V-sampler': [
    'A sampler reads a continuous waveform at scheduled times and puts the readings in order as a discrete sequence.',
    'It turns a waveform into data a digital filter can process. The clock spacing determines which variations the readings can capture.',
  ],
  'V-signal-d': [
    'A discrete-time signal is a sequence of values indexed by integers. x names the whole sequence and x[n] names the value at tick n.',
    'You can line up, delay, and add sequences by their tick numbers. The sample interval tells you how much physical time one tick represents.',
  ],
  'O-sample': [
    'Applying a sampling schedule means reading the same waveform at each time the schedule lists.',
    'You can change the recording times while keeping the original waveform fixed. This shows exactly which information the schedule preserves.',
  ],
  'V-quantizer': [
    'A quantizer maps each input value to one of a fixed set of allowed output levels.',
    'A device can store a finite set of levels. Nearby input values may land on the same level, so the recorded amplitude can differ from the original.',
  ],
  'O-quantize': [
    'Applying a level map replaces each sample value with its assigned level at the same tick. Rounding to the nearest level is one such map.',
    'This operation lets you trace amplitude error one sample at a time, before encoding the resulting levels.',
  ],
  'V-encoder': [
    'A binary encoder assigns a bit pattern to each quantized level index.',
    'It turns the chosen levels into data that can be stored or transmitted. A decoder with the same code map can recover the level indices.',
  ],
  'O-encode': [
    'Applying a code map looks up each level index and writes its assigned bit pattern. With a fixed word width, leading zeros are part of the word.',
    'A receiver can split the bit stream into equal-size words and recover which level each sample was assigned.',
  ],
  'S-domain': [
    'Domain settings specify what times and values a signal can have. For a recorder, they include the sample interval, allowed levels, and code map.',
    'The clock controls when you read, the level map controls which amplitudes survive, and the code map controls how you write them down.',
  ],
  'B-sampling': [
    'To reconstruct an ideal bandlimited signal from uniform samples, the sampling rate must exceed twice its highest frequency under the usual sampling theorem assumptions.',
    'If the clock is too slow, distinct tones can make the same sample sequence. The samples alone then give no way to identify the original tone.',
  ],
  'V-delay': [
    'A unit delay outputs the sample it stored on the previous tick, then stores the new sample for the next tick.',
    'One slot of memory lets a circuit combine the present with the past. Chain delays to reach farther back in time.',
  ],
  'S-run': [
    'Run state is the information the circuit carries from one tick to the next, such as the current contents of its delay registers.',
    'Two runs can use the same wiring and receive the same next sample yet produce different outputs because their memories differ.',
  ],
  'V-gain': [
    'A gain multiplies each sample by a chosen coefficient at its original tick.',
    'It sets how strongly a branch contributes when paths meet. A gain of one half makes that branch contribute half its sample value.',
  ],
  'V-adder': [
    'An adder outputs the sum of the values arriving at its inputs on the same tick.',
    'This is where overlapping contributions combine. Two sounds can reinforce each other or cancel, depending on their values at that tick.',
  ],
  'S-graph': [
    'A configured graph records which blocks a system contains, how their ports connect, and which parameter values they use.',
    'You can follow the graph to see where each contribution comes from. Changing a gain or moving a connection changes the rule the circuit runs.',
  ],
  'O-series': [
    'A series connection sends the output of one block into the input of the next block.',
    'The second block sees the first block’s result. Tracking that intermediate signal explains how the two operations combine.',
  ],
  'O-parallel': [
    'A parallel connection sends the same input through multiple branches and adds their outputs.',
    'It lets you build one output from distinct contributions, such as the sound you hear now and the copy that arrives one tick later.',
  ],
  'O-step': [
    'A system step takes one input sample and the stored values for the current tick, computes the output, and saves the values needed for the next tick.',
    'Reading the old value before writing the new one gives a delay its meaning. The order tells you which sample reaches the output now.',
  ],
  'O-realize': [
    'A realization is a concrete wiring of blocks that implements a system rule. Two realizations are equivalent when they give the same output for the same inputs under the stated initial conditions.',
    'You can rearrange a circuit to fit different implementation constraints while preserving what a listener or downstream block receives.',
  ],
  'D-impulse': [
    'The impulse response is the full output you record after giving a system one unit tap and leaving it alone. Start with empty memory, send 1 at tick 0 and 0 at every other tick, then record what comes out at every tick. We write h for the whole sequence and h[n] for its value at tick n.',
    'For a linear, time-invariant system, this one recording tells you how the system responds to any input. Each input tap makes a copy of h, scaled by the tap’s size and shifted to its tick. Add the copies to predict the full output. This is what convolution does.',
  ],
  'B-LTI': [
    'Linearity means scaled or added inputs give correspondingly scaled or added outputs. Time invariance means shifting an input in time shifts its output by the same amount.',
    'Together these properties let one impulse response describe the whole input–output behavior. They justify scaling the response, moving it to each input tick, and adding the copies.',
  ],
  'D-convolve': [
    'Convolution builds an output by starting a copy of the impulse response at each input tick, scaling that copy by the sample value, and adding all contributions that meet at each output tick.',
    'For a linear, time-invariant system starting at rest, this predicts the response to a whole recording from the response to one tap.',
  ],
  'D-properties': [
    'System properties describe how a rule behaves across inputs. Causality asks whether the output now can be computed from present and past inputs alone.',
    'A rule that needs a future reading can run on a stored recording, but a live device would need to wait for that reading before returning the corresponding output.',
  ],
  'B-causal': [
    'A causal system can produce the current output using only current and past inputs. For a linear, time-invariant system, its impulse response is zero before the input pulse arrives.',
    'You can spot a future dependency by looking for a response at a negative tick. A live echo can respond now or later.',
  ],
  'O-feedback': [
    'Feedback routes part of a system’s output back into a block that helps produce later outputs. In the echo circuit, a delay returns the previous output.',
    'An output can contain earlier echoes, so feeding it back can make one input pulse affect many future ticks. The return gain controls how much survives each trip.',
  ],
  'V-ARMA': [
    'An ARMA filter forms each output from a weighted sum of current or past inputs and past outputs.',
    'Past inputs give a finite set of direct contributions. Past outputs can carry those contributions forward again, so a small circuit can produce a long response.',
  ],
  'B-BIBO': [
    'Bounded-input, bounded-output stability means every input with a finite amplitude bound produces an output with a finite amplitude bound. A discrete LTI system has this property exactly when the sum of the absolute impulse-response values is finite.',
    'That sum limits how much even the largest allowed input samples can build up when their responses overlap.',
  ],
  'D-z': [
    'The Z transform turns an entire discrete sequence x into a function X(z). Each sample x[n] contributes x[n] times z to the power −n, and X(z) adds those terms wherever the sum converges.',
    'A one-tick delay becomes multiplication by z⁻¹. When the sequence is the impulse response, H(z) tells you how the circuit scales an exponential probe zⁿ wherever the response is defined.',
  ],
  'B-ROC': [
    'The region of convergence is the set of z values where the weighted sum defining the Z transform converges absolutely.',
    'It tells you which probe values give a finite transform and helps identify the sequence behind an expression. If it contains the unit circle, you can read the DTFT there.',
  ],
  'D-inverse-z': [
    'The inverse Z transform recovers the time sequence from a Z-domain expression together with its region of convergence.',
    'The same algebraic fraction can represent different sequences in different convergence regions. The region can decide whether the recovered values extend forward or backward in time.',
  ],
  'D-dtft': [
    'The discrete-time Fourier transform describes a sequence over frequency. Applied to an impulse response, it gives the system’s frequency response: the amplitude scaling and phase shift of each tone.',
    'You can tell which tones a filter keeps, weakens, or cancels. When the unit circle lies in the region of convergence, you can read this response by evaluating H(z) around that circle.',
  ],
  'D-design': [
    'Filter synthesis works backward from a desired behavior to candidate coefficients and a circuit that uses them.',
    'If you know which tones should pass or disappear, you can choose gains to make their contributions add or cancel, then test the candidate against the rest of the specification.',
  ],
  'D-coeff-error': [
    'Coefficient error is the difference between a gain you designed and the gain a finite-precision implementation can store.',
    'Even a small rounding change can alter sample values or how tones pass through the filter. Compare the implemented response with the intended one.',
  ],
  'B-design': [
    'A design acceptance boundary states the range of responses a filter must meet over specified frequencies or operating conditions.',
    'It turns a vague goal like “keep low tones” into a check. Passing at one frequency gives evidence for that point, and the full band must also pass.',
  ],
  'V-rate-index': [
    'A rate index map relates sample positions on an old clock to positions on a new clock.',
    'A retained value can get a new index while occurring at the same physical time. Tracking both clocks reveals which readings were kept and which times need estimates.',
  ],
  'O-up': [
    'Integer upsampling inserts zeros between the original samples to create a sequence on a denser time grid.',
    'It gives an interpolation filter places to put estimated values. The inserted zeros are placeholders at this stage.',
  ],
  'O-down': [
    'Integer downsampling keeps every Mth sample and indexes the retained values on a slower clock.',
    'It reduces the number of readings while keeping their physical times. A suitable low-pass filter before the selection helps prevent fast content from folding into slower frequencies.',
  ],
  'V-rational-rate': [
    'A rational rate change multiplies the sample rate by a ratio L/M by upsampling by L, filtering, then downsampling by M.',
    'It converts between clocks whose rates are related by a fraction. The filter estimates values on the denser grid and limits the bandwidth before the final selection.',
  ],
  'D-rate-spectrum': [
    'The spectrum after a rate change shows how frequency content moves, repeats, or overlaps when the clock changes. Aliasing happens when distinct frequencies overlap after sampling or downsampling.',
    'If two tones give the same retained readings, later processing cannot distinguish them from those readings alone. The difference lived in samples the slower clock did not keep.',
  ],
  'B-rate': [
    'A rate-change boundary sets the bandwidth the new sample rate can represent and the filtering needed to control images and aliasing.',
    'On a slower clock, frequencies above its Nyquist limit can fold into the range you intend to keep. Filtering before downsampling controls that overlap.',
  ],
};
