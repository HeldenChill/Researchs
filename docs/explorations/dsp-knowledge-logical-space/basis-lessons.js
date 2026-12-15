const dspLessons = {
  'V-signal-d': ['Discrete signal', 'The sampler wrote four microphone readings: 1, 3, 2, and 4. The plot puts the reading number n along the bottom and the recorded value x[n] at the top of each stem.', 'stem', [1,3,2,4], [], ''],
  'V-port': ['Typed port', 'A port states what kind of signal a block accepts or emits.', 'wire', ['waveform out','sequence in'], ['waveform out','sampler','sequence in'], 'Sampling makes the connection valid.'],
  'V-delay': ['Unit delay', 'Where does the first sound go if it waits one tick?', 'stem', [2,3,0], [0,2,3], 'The 2 arrives at tick 1. The 3 arrives at tick 2.'],
  'V-gain': ['Gain', 'Multiply every sample by the same coefficient.', 'stem', [1,2,0,3], [2,4,0,6], 'Gain 2 doubles the stems without changing their indices.'],
  'V-adder': ['Adder', 'Add values with matching indices.', 'wire', ['1, 2, 3','3, 0, 1'], ['1+3','2+0','3+1'], 'The resulting sequence is 4, 2, 4.'],
  'V-ARMA': ['ARMA structure', 'Think of the filter as a calculator with two memories. It reads the new input, remembers the last input and the last output, and uses all three to calculate the new output. Here x means input, y means output, n means this tick, and n−1 means the previous tick.', 'wire', ['x[n] = 3','x[n-1] = 2','y[n-1] = 4'], ['3','0.5 × 2','0.25 × 4','y[n] = 5'], 'The previous output returns through a gain of 0.25.'],
  'V-signal-c': ['Continuous-time signal', 'A waveform is defined at intermediate times as well as at marked ticks.', 'wave', [1,3,2,4,1], [1,3,2,4,1], 'Read the curve between ticks 1 and 2.'],
  'V-sampler': ['Sampler', 'Keep the waveform value at each tick of a clock.', 'sample', [1,3,2,4,1], [1,3,2,4,1], 'The output has one stem per clock tick.'],
  'V-quantizer': ['Quantizer', 'Map each amplitude to one of the available levels.', 'stem', [0.4,1.6,2.2,2.8], [0,2,2,3], 'Nearest-integer quantization changes amplitudes at fixed indices.'],
  'V-encoder': ['Binary encoder', 'Give each level index a fixed-width code word.', 'wire', ['level 0','level 2','level 3'], ['00','10','11'], 'The codes describe the same level indices.'],
  'V-rate-index': ['Rate index', 'Reindex the even input positions on the slower output clock.', 'stem', [1,2,3,4,5], [1,3,5], 'Output index 1 reads input index 2.'],
  'V-rational-rate': ['Rational rate change', 'Imagine you have six temperature readings from one second, but a device needs nine readings per second. The job is to estimate the temperature at the nine times the device expects.', 'wire', [], [], ''],
  'S-graph': ['Configured graph', 'The graph stores block types, connections, and coefficients.', 'wire', ['input','gain ×2','output'], ['input','gain ×3','output'], 'Changing the coefficient changes the configuration.'],
  'S-run': ['Run state', 'A delay register holds a sample between ticks.', 'wire', ['input 5','register 2'], ['output 2','register 5'], 'Read the old register before writing the new sample.'],
  'S-domain': ['Domain settings', 'Sampling interval and quantization levels describe the signal instance.', 'wire', ['clock 2 ms','levels 0, 1'], ['clock 1 ms','levels 0, 1'], 'The clock changes while the amplitude levels stay fixed.'],
  'O-series': ['Series connection', 'Feed the first system output into the second system input.', 'wire', ['input 2','gain ×3','gain ×2'], ['2','6','12'], 'The second gain receives 6.'],
  'O-parallel': ['Parallel connection', 'Give both branches the same input and add their outputs.', 'wire', ['input 2','gain ×3 and gain ×2'], ['upper 6','lower 4','sum 10'], 'Both branches read the original input 2.'],
  'O-feedback': ['Feedback connection', 'The filter remembers its last output. Each tick, it adds half of that remembered value to the new input.', 'wire', [], [], ''],
  'O-step': ['Step the system', 'Advance one tick of y[n] = x[n] + x[n-1].', 'wire', ['x[n] = 5','stored 2'], ['output 7','store 5'], 'The next tick can now read 5 as its previous input.'],
  'O-realize': ['Equivalent realization', 'Rewrite the arrangement while preserving the input-output rule.', 'wire', ['delay then gain ×2'], ['gain ×2 then delay'], 'With zero initial memory, both give y[n] = 2x[n-1].'],
  'O-sample': ['Apply a sampling schedule', 'Evaluate the continuous curve at the shown ticks.', 'sample', [1,4,1,3,2], [1,4,1,3,2], 'The clock determines where samples are taken.'],
  'O-quantize': ['Apply a level map', 'Round to the nearest integer at each index.', 'stem', [0.2,0.8,1.4,2.7], [0,1,1,3], 'Different inputs can land on the same level.'],
  'O-encode': ['Apply a code map', 'Encode the given indices as two-bit binary words.', 'wire', ['3','1','2'], ['11','01','10'], 'Leading zeros keep the word width fixed.'],
  'O-down': ['Downsample by two', 'Retain x[0], x[2], x[4], and so on.', 'stem', [2,1,4,3,5], [2,4,5], 'The same physical interval now contains fewer output samples.'],
  'O-up': ['Upsample by two', 'Insert one zero between consecutive input samples.', 'stem', [2,4,1], [2,0,4,0,1], 'An interpolation filter can fill in the new grid afterward.'],
  'D-impulse': ['Impulse response', 'A short echo plays each sound now and once more on the next tick.', 'wire'],
  'D-convolve': ['Convolution', 'Imagine hearing each sound twice: once when it happens, and once as an echo one tick later. If two sounds arrive at the same tick, add them.', 'stem', [2,3,0], [2,5,3], 'At the overlap, 2 and 3 add to 5.'],
  'D-z': ['Z transform', 'Turn a one-tick echo into multiplication.', 'wire'],
  'D-inverse-z': ['Inverse Z transform', 'Use the region of convergence to choose the sequence represented by the expression.', 'wire', ['1 / (1 - 0.5z^-1)','|z| > 0.5'], ['n ≥ 0','1, 0.5, 0.25, …'], 'The specified ROC selects the right-sided expansion.'],
  'D-dtft': ['Frequency response', 'What happens if you halve both branches of the short echo and play a steady or alternating signal?', 'wire'],
  'D-properties': ['System properties', 'Test causality by asking whether output needs a future sample.', 'wire', ['y[n] = x[n+1]'], ['reads index n+1','noncausal'], 'A future dependency is enough to fail the causality test.'],
  'D-coeff-error': ['Coefficient precision', 'Round a gain from 0.48 to 0.5 and compare the impulse response.', 'stem', [0.48,0,0], [0.5,0,0], 'The first output rises by 0.02. Both plots use the same scale.'],
  'D-design': ['Filter synthesis', 'Start from an output requirement and derive a candidate filter.', 'wire', ['pass DC','reject alternating input'], ['candidate [0.5, 0.5]','sum of taps = 1','alternating sum = 0'], 'The candidate satisfies these two checks.'],
  'D-rate-spectrum': ['Aliasing under downsampling', 'Cosines at π/4 and 3π/4 become indistinguishable after keeping even samples.', 'wire', ['π/4','3π/4'], ['π/2','3π/2 ≡ -π/2','same cosine'], 'Two different input frequencies fold onto one output cosine.'],
  'B-LTI': ['Linearity and time invariance', 'A fixed gain scales superposed inputs and commutes with a time shift.', 'wire', ['gain ×2','shift right'], ['shift right','gain ×2','same output'], 'The shift test here illustrates time invariance for a fixed gain.'],
  'B-causal': ['Causality boundary', 'A causal LTI system cannot respond before an impulse arrives.', 'stem', [0,0,1,0,0], [0,0,1,0.5,0], 'Here the middle stem is n = 0. Earlier output stems are zero.'],
  'B-BIBO': ['BIBO stability', 'An impulse response with finite absolute sum bounds the response to any bounded input.', 'wire', ['h = [0.5, 0.5]','|x[n]| ≤ 2'], ['sum |h| = 1','|y[n]| ≤ 2'], 'The finite sum gives a uniform output bound.'],
  'B-ROC': ['Region of convergence', 'Check whether the convergence region contains the unit circle.', 'wire', ['ROC |z| > 0.5','unit circle |z| = 1'], ['1 > 0.5','DTFT available'], 'The circle lies entirely inside this convergence region.'],
  'B-sampling': ['Sampling boundary', 'For this 3 Hz tone, a sampling clock above 6 Hz avoids folding.', 'wire', ['tone 3 Hz','clock 4 Hz'], ['clock 8 Hz','Nyquist frequency 4 Hz','tone stays below it'], 'At the 4 Hz clock the tone would fold to 1 Hz.'],
  'B-design': ['Design acceptance', 'Compare a candidate magnitude against a passband floor.', 'wire', ['floor 0.95','candidate 0.90'], ['0.90 < 0.95','fails this check'], 'This check is at one frequency. The full band also needs checking.'],
  'B-rate': ['Rate-change boundary', 'Before downsampling by two, remove content above the new Nyquist limit.', 'wire', ['old band up to π','new limit π/2'], ['low-pass before ↓2','then keep even samples'], 'The prefilter limits folding into the retained band.'],
};

const lessonReading = {
  'V-signal-d': 'Read x[n] as “the recorded value at reading number n.” The index tells you where to look. The height tells you what was recorded.',
  'V-port': 'Think of a port as a socket with a label. A waveform port carries a curve defined at every time. A sequence port carries a list of readings. The sampler between them converts the curve into the list.',
  'V-delay': 'A delay is a one-slot memory. If the first input is 2, it appears at output index 1 instead of index 0. The initial 0 is what was in memory before the first reading.',
  'V-gain': 'Gain is a scale factor. With gain 2, the reading at index 1 changes from 2 to 4. The clock and index are the same.',
  'V-adder': 'Imagine two sensors that take readings on the same clock. At index 0 their readings are 1 and 3, so the combined output is 4. Pair values by index before adding.',
  'V-ARMA': 'The two memory boxes are different: one remembers the input, the other remembers the output you computed. A weight says how much each remembered value contributes this tick.',
  'V-signal-c': 'If the curve describes temperature, you can ask what it says after 1.5 seconds. The marked points are examples along the curve. The smooth curve also specifies values between them.',
  'V-sampler': 'Sampling chooses when to read. At tick 1 the curve is at 3, so the output list contains 3 at index 1. Sampling alone keeps that height as measured.',
  'V-quantizer': 'Imagine a thermometer display that only shows whole degrees. It can measure 1.6, but it reports 2. Quantization changes which heights are available.',
  'V-encoder': 'A level index tells you which level was selected. A code word tells you which bits represent that index. With two bits, index 2 is written 10.',
  'V-rate-index': 'The two clocks count at different speeds. The slower clock calls its second reading index 1. It came from index 2 on the fast clock.',
  'V-rational-rate': 'Why use 18 positions? Both clocks fit on that grid. The old clock reads every third position (18 ÷ 3 = 6). The new clock reads every second position (18 ÷ 2 = 9). Every row below covers the same second.',
  'S-graph': 'The graph is the saved wiring diagram and its settings. Replacing gain 2 with gain 3 changes the recipe even before any sample runs through it.',
  'S-run': 'Run state is what the system remembers at this instant. Read the stored 2 for the output, then replace it with 5 so the next tick can read 5.',
  'S-domain': 'The clock says when readings exist. The level set says which amplitudes can be represented. A shorter clock interval changes how often you measure while leaving the allowed heights alone.',
  'O-series': 'A series connection hands one block’s output to the next. Start at 2, pass through gain 3 to get 6, then send that 6 through gain 2 to get 12.',
  'O-parallel': 'A parallel connection copies the input to two branches. Both gains receive 2. One returns 6 and one returns 4. The final adder combines them into 10.',
  'O-feedback': 'The delay holds the output until the next tick. The feedback gain of 0.5 is a fixed choice in this example.',
  'O-step': 'One step is one clock tick. Start with 2 in memory and 5 at the input. The adder outputs 7, then the register saves 5 for the next tick.',
  'O-realize': 'Try a sample of 3. Delay then double produces 6 one tick later. Double then delay also produces 6 one tick later. The wiring changes, while this input-output rule stays the same.',
  'O-sample': 'At each marked time, read the curve straight up from the clock tick. The dot’s height becomes one sample in the output list.',
  'O-quantize': 'Allowed levels are 0, 1, 2, and 3 in this example. A reading of 0.8 is closer to 1 than to 0, so its output moves to 1 at the same index.',
  'O-encode': 'This example uses a two-bit representation. Index 3 becomes 11 because the two bit places have values 2 and 1. Index 1 becomes 01.',
  'O-down': 'Keep input positions 0, 2, and 4. Discard positions 1 and 3. On the slower clock the retained values are numbered 0, 1, and 2.',
  'O-up': 'Put the old samples at the even indices of a grid with double the rate. The new odd indices start at zero. A separate interpolation filter can estimate values there.',
  'D-impulse': 'Start with a quiet circuit. Play a single 1 and stay quiet. Every sound you hear afterward came from that one input. Keep the result and use it to predict what happens when you play 2 and 3 on consecutive ticks.',
  'D-convolve': 'In this example the filter gives the sound now and its echo equal weight. Those two weights are written h = [1, 1]. The input plays a 2, then a 3, then goes quiet.',
  'D-z': 'The convolution lesson added a sound to its one-tick echo. The Z transform writes each sound as a sum of terms, one power of z per tick. Watch how multiplying by z⁻¹ shifts the echo without changing its sample values.',
  'D-inverse-z': 'Working backward from the formula, the stated convergence region tells you which expansion to use. Here the expansion starts at index 0 and each value is half the previous one.',
  'D-dtft': 'Imagine testing the same filter with slow and fast waves. A two-tap average leaves a constant signal alone. It cancels a signal that alternates +1 and −1 at every sample, because each pair adds to zero.',
  'D-properties': 'To test causality, freeze the clock at tick n. If you need x[n+1] to compute the current output, the rule asks for a sample that has not arrived yet.',
  'D-coeff-error': 'With an impulse as input, the output reveals the gain. A stored coefficient of 0.50 in place of 0.48 gives a first output 0.02 larger.',
  'D-design': 'Start with the behavior you want. Two equal weights of 0.5 sum to 1 for a constant input, and their alternating sum is zero. Those checks motivate this candidate.',
  'D-rate-spectrum': 'Keeping every second sample doubles the digital angle per output tick. The two input angles become π/2 and 3π/2. At integer ticks the second produces the same cosine as the first.',
  'B-LTI': 'A fixed gain is linear because it distributes over addition. It is time invariant because shifting the input shifts its output by exactly the same amount.',
  'B-causal': 'The center mark is the moment the impulse arrives. A causal filter can respond at that mark or afterward. Before it arrives, the impulse contributes zero.',
  'B-BIBO': 'If every input magnitude is at most 2, each half-weighted tap contributes at most 1 in magnitude. Their sum cannot exceed 2 in magnitude on any tick.',
  'B-ROC': 'The region of convergence tells you where the infinite Z-transform sum is valid. To read the frequency response on the unit circle, every point on that circle must be in the region.',
  'B-sampling': 'At 4 samples per second, a 3 Hz tone produces the same sample pattern as a 1 Hz cosine with the same starting phase. At 8 samples per second, 3 Hz lies below half the sampling rate.',
  'B-design': 'A passband floor is a minimum acceptable gain. At this test frequency the candidate gives 0.90 while the requirement is 0.95, so the candidate fails here.',
  'B-rate': 'After halving the sample rate, the usable frequency band is narrower. Low-pass filtering before dropping samples removes high-frequency content that could fold into the narrower band.',
};


const lessonBench = document.querySelector('#lesson-bench');
const lessonPicker = document.querySelector('#lesson-picker');
const lessonTitle = document.querySelector('#lesson-title');
const lessonDefinition = document.querySelector('#lesson-definition');
const lessonDefinitionText = document.querySelector('#lesson-definition-text');
const lessonDefinitionPayoff = document.querySelector('#lesson-definition-payoff');
const lessonExplanation = document.querySelector('#lesson-explanation');
const lessonGuide = document.querySelector('#lesson-reading');
const lessonResult = document.querySelector('#lesson-result');
const lessonStage = document.querySelector('#lesson-stage');
const lessonContext = document.querySelector('#lesson-context');
const previousLesson = document.querySelector('#lesson-previous');
const nextLesson = document.querySelector('#lesson-next');
const playLessonButton = document.querySelector('#lesson-play');
const showFullLessonButton = document.querySelector('#lesson-show-all');
const lessonOrder = dspStudyPath.flatMap(chapter => chapter.ids);
const lessonRows = [...document.querySelectorAll('#model tbody tr')];
const reducedLessonMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let lessonRun = new AbortController();
let readingStep = 0;
const discreteReading = [
  'The first reading is x[0] = 1. The 0 tells you which reading to look up. The 1 tells you what was measured.',
  'Find 2 along the bottom and follow its stem up. The dot is labeled 2, so x[2] = 2. This is the third reading because the count starts at zero.',
  'Halfway between readings 2 and 3 is n = 2.5. The microphone waveform can change there, but the sampler recorded no value at that index.',
];

for (const chapter of dspStudyPath) {
  const group = document.createElement('optgroup');
  group.label = chapter.title;
  for (const id of chapter.ids) group.append(new Option(dspLessons[id][0], id));
  lessonPicker.append(group);
}

for (const row of lessonRows) {
  const cell = row.cells[0];
  const id = cell.textContent.trim();
  if (!Object.hasOwn(dspLessons, id)) continue;
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'lesson-link';
  open.textContent = id;
  open.setAttribute('aria-label', 'Show example for ' + dspLessons[id][0]);
  open.addEventListener('click', () => {
    lessonPicker.value = id;
    selectLesson();
    lessonPicker.focus({preventScroll: true});
    lessonBench.scrollIntoView({block: 'start'});
  });
  cell.replaceChildren(open);
}

function drawLessonPlot(values, mode, scale, label, output, id, canvas = document.createElement('canvas'), motion) {
  canvas.width = 640;
  canvas.height = 220;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label + '. Marked values: ' + values.join(', '));
  const ctx = canvas.getContext('2d');
  const left = 38;
  const right = 602;
  const base = 172;
  const x = i => left + i * (right - left) / Math.max(values.length - 1, 1);
  const y = v => base - 125 * v / scale;
  const color = output ? '#0F766E' : '#1D4ED8';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#D6D2C8';
  for (const level of [0, 0.5, 1]) {
    ctx.beginPath();
    ctx.moveTo(22, y(level * scale));
    ctx.lineTo(618, y(level * scale));
    ctx.stroke();
  }
  ctx.font = '19px Consolas, monospace';
  ctx.textAlign = 'center';
  if (mode === 'wave') {
    ctx.beginPath();
    ctx.moveTo(x(0), y(values[0]));
    if (id === 'D-dtft') {
      for (let step = 1; step <= 100; step++) {
        ctx.lineTo(left + (right - left) * step / 100, y(Math.cos(Math.PI * step / 200)));
      }
    }
    for (let i = 1; id !== 'D-dtft' && i < values.length; i++) {
      const middle = (x(i - 1) + x(i)) / 2;
      ctx.bezierCurveTo(middle, y(values[i - 1]), middle, y(values[i]), x(i), y(values[i]));
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  values.forEach((value, index) => {
    const inMotion = motion && motion.progress < 1;
    const mark = !inMotion || mode === 'wave';
    const selected = id === 'V-signal-d' && index === 2 && readingStep === 1;
    const stemColor = selected ? '#0F766E' : color;
    if (mode !== 'wave' && mark) {
      ctx.beginPath();
      ctx.moveTo(x(index), base);
      ctx.lineTo(x(index), y(value));
      ctx.strokeStyle = stemColor;
      ctx.lineWidth = selected ? 7 : 4;
      ctx.stroke();
    }
    if (mark) {
      ctx.beginPath();
      ctx.arc(x(index), y(value), selected ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = stemColor;
      ctx.fill();
    }
    ctx.fillStyle = '#12171D';
    const tick = id === 'D-dtft' ? ['0', 'π/4', 'π/2', '3π/4', 'π'][index]
      : id === 'B-causal' ? String(index - 2) : String(index);
    ctx.fillText(tick, x(index), 202);
    if (mode !== 'wave' && mark) ctx.fillText(String(value), x(index), y(value) - 11);
  });
  if (motion && motion.progress < 1) {
    const {points, progress} = motion;
    points.forEach(({from, to, start, end, fade}, index) => {
      const local = Math.min(1, Math.max(0, progress * 1.65 - index * 0.65 / points.length));
      const eased = local * local * (3 - 2 * local);
      const position = left + (right - left) * (from + (to - from) * eased);
      const height = y(start + (end - start) * eased);
      ctx.globalAlpha = fade === 'out' ? 1 - eased : fade === 'in' ? eased : 1;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(position, base);
      ctx.lineTo(position, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(position, height, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  if (id === 'V-signal-d' && readingStep === 2) {
    const gap = (x(2) + x(3)) / 2;
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gap, base - 121);
    ctx.lineTo(gap, base + 6);
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.fillText('2.5', gap, 202);
    ctx.restore();
  }
  if (mode === 'wave' && output) {
    const point = id === 'D-dtft' ? right : (x(1) + x(2)) / 2;
    const value = id === 'D-dtft' ? values.at(-1) : (values[1] + values[2]) / 2;
    ctx.beginPath();
    ctx.arc(point, y(value), 10, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  return canvas;
}

function buildLessonPose(label, values, mode, scale, output, id) {
  const pose = document.createElement('figure');
  const caption = document.createElement('figcaption');
  caption.textContent = label;
  pose.className = output ? 'lesson-pose lesson-after' : 'lesson-pose';
  pose.append(caption);
  pose.append(drawLessonPlot(values, mode, scale, label, output, id));
  return pose;
}

const sampleProcess = {
  'V-delay': 'Take each blue sample in order and move its value one slot to the right. Slot 0 starts at zero.',
  'V-gain': 'Hold each index fixed. Multiply its height by 2.',
  'V-sampler': 'At each clock tick, drop a stem from the curve to the axis. Keep the value at that tick.',
  'O-sample': 'At each clock tick, drop a stem from the curve to the axis. Keep the value at that tick.',
  'V-quantizer': 'At each index, move the dot vertically to the nearest allowed integer level.',
  'O-quantize': 'At each index, compare the dot with its neighboring integer levels and move it to the nearer one.',
  'O-down': 'Cross out the odd-indexed input samples. Move the survivors onto consecutive output indices.',
  'V-rate-index': 'Cross out the odd indices. Rename input indices 0, 2, 4 as output indices 0, 1, 2.',
  'O-up': 'Move each existing sample to twice its original index. Insert zero-valued samples in the gaps.',
  'D-convolve': 'The first scaled copy of h contributes [2, 2, 0]. The second contributes [0, 3, 3]. Add the two contributions at each index.',
  'D-coeff-error': 'An impulse exposes the gain directly. Rounding the coefficient raises the first sample from 0.48 to 0.50.',
  'B-causal': 'Start at the impulse at n = 0. Draw the output there and at the following tick. Earlier values stay zero.',
};

function stemPaths(id, before, after) {
  const oldPosition = i => i / Math.max(1, before.length - 1);
  const newPosition = i => i / Math.max(1, after.length - 1);

  if (id === 'V-delay') {
    return before.map((value, i) => ({
      from: oldPosition(i), to: newPosition(i + 1), start: value, end: value,
      fade: i === before.length - 1 ? 'out' : undefined,
    }));
  }
  if (id === 'O-down' || id === 'V-rate-index') {
    return before.map((value, i) => ({
      from: oldPosition(i), to: i % 2 ? oldPosition(i) : newPosition(i / 2),
      start: value, end: value, fade: i % 2 ? 'out' : undefined,
    }));
  }
  return after.map((value, i) => {
    const isUpsampling = id === 'O-up';
    const isReadingClock = id === 'V-sampler' || id === 'O-sample';
    const drawsResult = ['D-impulse', 'D-convolve', 'B-causal'].includes(id);
    const unchangedIndex = newPosition(i);
    return {
      from: isUpsampling && i % 2 === 0 ? oldPosition(i / 2) : unchangedIndex,
      to: unchangedIndex,
      start: isUpsampling ? value : isReadingClock || drawsResult ? 0 : before[i] ?? 0,
      end: value,
      fade: isUpsampling && i % 2 ? 'in' : undefined,
    };
  });
}

function holdLesson(duration, signal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise(resolve => {
    const stop = () => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve(true);
    }, duration);
    signal.addEventListener('abort', stop, {once: true});
  });
}

function animateStems(canvas, id, before, after, scale, signal) {
  const points = stemPaths(id, before, after);
  const start = performance.now();
  function frame(now) {
    if (signal.aborted) return;
    const progress = Math.min(1, (now - start) / 1800);
    drawLessonPlot(after, 'stem', scale, 'Output', true, id, canvas, {points, progress});
    if (progress < 1) requestAnimationFrame(frame);
  }
  frame(start);
}

async function moveLessonToken(stage, from, to, value, weighted, signal, reduced) {
  if (signal.aborted || reduced) return;
  const token = document.createElement('span');
  token.className = weighted ? 'arma-token is-weighted' : 'arma-token';
  token.textContent = value;
  token.setAttribute('aria-hidden', 'true');
  stage.append(token);
  const origin = stage.getBoundingClientRect();
  const position = node => {
    const box = node.getBoundingClientRect();
    return 'translate(' + (box.left + (box.width - token.offsetWidth) / 2 - origin.left)
      + 'px,' + (box.top + (box.height - token.offsetHeight) / 2 - origin.top) + 'px)';
  };
  const animation = token.animate(
    [{transform: position(from)}, {transform: position(to)}],
    {duration: 640, easing: 'cubic-bezier(.45, 0, .35, 1)', fill: 'both'},
  );
  const cancel = () => animation.cancel();
  signal.addEventListener('abort', cancel, {once: true});
  await animation.finished.catch(() => {});
  signal.removeEventListener('abort', cancel);
  token.remove();
}

async function playArma(signal, reduced) {
  const diagram = document.createElement('div');
  diagram.className = 'arma-diagram';
  diagram.innerHTML = [
    '<p class="arma-feedback"><strong>Choose the weights first</strong><br>This example uses fixed weights of 1, 0.5, and 0.25. A real design might calculate them to meet a target frequency response or estimate them from data.</p>',
    '<p class="arma-tick"></p>',
    ...['New input', 'Stored input', 'Stored output'].map((label, i) =>
      '<div class="arma-row"><div class="arma-cell arma-source"><small>' + label + '</small><code></code></div>'
      + '<span class="arma-arrow" aria-hidden="true">→</span>'
      + '<div class="arma-cell arma-gain">× ' + [1, 0.5, 0.25][i] + '</div>'
      + '<span class="arma-arrow" aria-hidden="true">→</span>'
      + '<div class="arma-cell arma-term"></div></div>'),
    '<p class="arma-sum"></p>',
    '<div class="arma-memory"><div class="arma-cell"><small>Save input for next tick</small><code></code></div>'
      + '<div class="arma-cell"><small>Save output for next tick</small><code></code></div></div>',
    '<ol class="arma-history" aria-label="Completed ticks"></ol>',
  ].join('');
  lessonStage.replaceChildren(diagram);
  const rows = [...diagram.querySelectorAll('.arma-row')];
  const ticker = diagram.querySelector('.arma-tick');
  const sum = diagram.querySelector('.arma-sum');
  const memory = [...diagram.querySelectorAll('.arma-memory .arma-cell')];
  const history = diagram.querySelector('.arma-history');
  const weights = [1, 0.5, 0.25];
  let previousInput = 2;
  let previousOutput = 4;

  for (const [tick, input] of [3, 1].entries()) {
    if (signal.aborted) return;
    ticker.textContent = 'Tick ' + (tick + 1);
    const values = [input, previousInput, previousOutput];
    const contributions = values.map((value, i) => value * weights[i]);
    const output = contributions.reduce((total, part) => total + part, 0);
    rows.forEach((row, i) => {
      row.querySelector('code').textContent = ['x[n]', 'x[n−1]', 'y[n−1]'][i] + ' = ' + values[i];
      row.querySelector('.arma-term').textContent = '—';
    });
    sum.textContent = 'Adder waiting for three contributions';
    memory.forEach(cell => { cell.querySelector('code').textContent = '—'; });
    lessonResult.textContent = tick === 0
      ? 'The new input is 3. The filter starts this example with 2 and 4 already in memory.'
      : 'The input changes to 1. Read back the input 3 and output 5 that we just saved.';
    if (!reduced && !await holdLesson(2400, signal)) return;
    for (const [i, row] of rows.entries()) {
      const source = row.querySelector('.arma-source');
      const gain = row.querySelector('.arma-gain');
      const term = row.querySelector('.arma-term');
      lessonResult.textContent = 'Multiply ' + values[i] + ' by ' + weights[i] + ' to get ' + contributions[i] + '.';
      gain.classList.add('is-current');
      await moveLessonToken(diagram, source, gain, values[i], false, signal, reduced);
      await moveLessonToken(diagram, gain, term, contributions[i], true, signal, reduced);
      if (signal.aborted) return;
      gain.classList.remove('is-current');
      term.textContent = contributions[i];
    }
    const calculation = contributions.join(' + ') + ' = ' + output;
    lessonResult.textContent = 'Add the three weighted contributions.';
    for (const [i, row] of rows.entries()) {
      await moveLessonToken(diagram, row.querySelector('.arma-term'), sum, contributions[i], true, signal, reduced);
    }
    if (signal.aborted) return;
    sum.textContent = 'Output y[n] = ' + calculation;
    const record = document.createElement('li');
    record.textContent = 'Tick ' + (tick + 1) + ': ' + calculation + '. Save input ' + input + ' and output ' + output + '.';
    history.append(record);
    if (!reduced && !await holdLesson(1500, signal)) return;
    lessonResult.textContent = 'Save the current input and output. The previous output feeds back on the next tick.';
    await moveLessonToken(diagram, rows[0].querySelector('.arma-source'), memory[0], input, false, signal, reduced);
    memory[0].querySelector('code').textContent = input;
    await moveLessonToken(diagram, sum, memory[1], output, true, signal, reduced);
    memory[1].querySelector('code').textContent = output;
    previousInput = input;
    previousOutput = output;
    if (!reduced && !await holdLesson(1900, signal)) return;
  }
  lessonResult.textContent = 'Compare the two ticks. The weights stay fixed. The stored output changes from 4 to 5 to 3.75 and helps determine what comes next.';
}


async function playConvolution(signal, reduced) {
  const input = [2, 3, 0];
  const captions = [
    'Tick 0. The earlier lesson gave us the pulse response [1, 1]. Multiply it by the new sound 2 to get [2, 2], starting here.',
    'Tick 1. Sound 3 starts its own copy [3, 3]. Its first 3 and the last 2 from the earlier copy make 5.',
    'Tick 2. The input is quiet. You hear the last 3 from the second copy.',
  ];
  const table = document.createElement('table');
  table.className = 'convolution-table';
  table.setAttribute('aria-label', 'Current input, one-tick echo, and their sum on a shared timeline');
  table.innerHTML = `
    <thead><tr><th scope="col">Time</th><th scope="col">Tick 0</th><th scope="col">Tick 1</th><th scope="col">Tick 2</th></tr></thead>
    <tbody>
      <tr><th scope="row">Sound now <small>x[n]</small></th><td>2</td><td>3</td><td>0</td></tr>
      <tr><th scope="row">Echo <small>x[n−1]</small></th><td>—</td><td>—</td><td>—</td></tr>
      <tr class="convolution-output"><th scope="row">What you hear <small>y[n]</small></th><td>—</td><td>—</td><td>—</td></tr>
    </tbody>
  `;
  const formula = document.createElement('p');
  formula.className = 'convolution-formula';
  formula.textContent = 'y[n] = x[n] + x[n−1]';
  lessonStage.replaceChildren(table, formula);
  const [current, echo, output] = [...table.tBodies[0].rows].map(row => [...row.cells].slice(1));
  for (const [n, sample] of input.entries()) {
    if (signal.aborted) return;
    const previous = n === 0 ? 0 : input[n-1];
    const column = [current[n], echo[n], output[n]];
    column.forEach(cell => cell.classList.add('is-active'));
    lessonResult.textContent = captions[n];
    if (n > 0) await moveLessonToken(lessonStage,current[n-1],echo[n],previous,false, signal, reduced);
    if (signal.aborted) return;
    echo[n].textContent = previous;
    if (!reduced && !await holdLesson(800,signal)) return;
    await moveLessonToken(lessonStage,current[n],output[n],sample,false, signal, reduced);
    await moveLessonToken(lessonStage,echo[n],output[n],previous,true, signal, reduced);
    if (signal.aborted) return;
    output[n].textContent = sample + ' + ' + previous + ' = ' + (sample+previous);
    if (!reduced && !await holdLesson(2250,signal)) return;
    column.forEach(cell => cell.classList.remove('is-active'));
  }
  lessonResult.textContent = 'The output is 2, 5, 3. Convolution does this same job for any set of filter weights: multiply the current and earlier inputs by their weights, then add the contributions at each tick.';
}

async function playRateConversion(signal, reduced) {
  const figure = document.createElement('figure');
  figure.className = 'rate-timeline';
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 368;
  canvas.setAttribute('role', 'img');
  figure.append(canvas);
  const notes = document.createElement('ol');
  notes.className = 'rate-notes';
  lessonStage.replaceChildren(figure, notes);
  lessonResult.textContent = '';
  const stages = [
    ['6 original readings', 'The blue dots are the six measurements already recorded. They sit on positions 0, 3, 6, 9, 12, and 15.'],
    ['18 positions: insert zeros', 'The pale circles are temporary zeros between measurements. They are placeholders, not measured temperatures.'],
    ['18 estimates: filter', 'The filter reconstructs this smooth example on the denser grid. The heights between the old measurements are now estimates.'],
    ['9 output readings: keep every other', 'The green dots are the nine positions the new device reads. Keep positions 0, 2, 4, …, 16. All four rows show the same second.'],
  ];
  const ctx = canvas.getContext('2d');
  const gridX = i => 26 + i * 39;
  const exampleValue = i => 2 + Math.cos(2 * Math.PI * i / 18);

  function draw(visible, progress) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'left';
    ctx.font = '23px system-ui, sans-serif';
    ctx.fillStyle = '#434E59';
    ctx.fillText('0 s', gridX(0), 358);
    ctx.textAlign = 'right';
    ctx.fillText('1 s', gridX(18), 358);
    for (let i = 0; i <= 18; i++) {
      ctx.strokeStyle = i % 6 === 0 ? '#bbb7ac' : '#e4e0d8';
      ctx.beginPath();
      ctx.moveTo(gridX(i), 22);
      ctx.lineTo(gridX(i), 332);
      ctx.stroke();
    }
    stages.slice(0, visible + 1).forEach(([label], row) => {
      const base = 79 + row * 82;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#12171D';
      ctx.fillText(label, gridX(0), base - 47);
      ctx.strokeStyle = '#a9a59c';
      ctx.beginPath();
      ctx.moveTo(gridX(0), base);
      ctx.lineTo(gridX(18), base);
      ctx.stroke();
      for (let i = 0; i < 18; i++) {
        if (row === 0 && i % 3 !== 0 || row === 3 && i % 2 !== 0) continue;
        const oldSample = i % 3 === 0;
        const placeholder = row === 1 && !oldSample;
        const height = placeholder ? 0 : exampleValue(i) * 11;
        const stagger = row === visible ? Math.max(0, Math.min(1, progress * 1.7 - i / 18 * .7)) : 1;
        const top = base - height * stagger;
        ctx.globalAlpha = stagger;
        ctx.strokeStyle = ctx.fillStyle = row < 2 && oldSample ? '#1D4ED8' : '#0F766E';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gridX(i), base);
        ctx.lineTo(gridX(i), top);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(gridX(i), top, placeholder ? 3.5 : 5, 0, Math.PI * 2);
        if (placeholder) {
          ctx.strokeStyle = '#8a867c';
          ctx.stroke();
        } else ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  for (const [index, [label, message]] of stages.entries()) {
    if (signal.aborted) return;
    const note = document.createElement('li');
    note.textContent = message;
    note.setAttribute('aria-current', 'step');
    notes.append(note);
    canvas.setAttribute('aria-label', 'Shared one-second timeline through ' + label + '. Read the steps below for details.');
    if (reduced || index === 0) {
      draw(index, 1);
    } else {
      const start = performance.now();
      const frame = now => {
        if (signal.aborted) return;
        const progress = Math.min(1, (now - start) / 950);
        draw(index, progress);
        if (progress < 1) requestAnimationFrame(frame);
      };
      frame(start);
    }
    if (!reduced && !await holdLesson(3400, signal)) return;
    note.removeAttribute('aria-current');
  }
  playRateCloseup(exampleValue, signal, reduced);
}

function playRateCloseup(exampleValue, signal, reduced) {
  if (signal.aborted) return;
  const figure = document.createElement('figure');
  figure.className = 'rate-timeline rate-closeup';
  const title = document.createElement('h4');
  title.textContent = 'Where does the new reading come from?';
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 215;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Close-up of the first interval. Original measurements at 0 and 167 milliseconds are 3.00 and 2.50. The new clock asks for an estimated value of 2.77 at 111 milliseconds.');
  const caption = document.createElement('figcaption');
  caption.textContent = 'The old clock measured 3.00 at 0 ms and 2.50 at about 167 ms. The new clock asks for a reading at about 111 ms. Follow the green marker up to the reconstructed curve. Its height is about 2.77 in this example.';
  figure.append(title, canvas, caption);
  lessonStage.append(figure);

  const ctx = canvas.getContext('2d');
  const x = slot => 72 + 610 * slot / 3;
  const y = value => 145 - (value - 2.3) * 140;
  const floor = 153;
  const newSlot = 2;

  function draw(progress) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '23px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#a9a59c';
    ctx.beginPath();
    ctx.moveTo(x(0) - 15, floor);
    ctx.lineTo(x(3) + 15, floor);
    ctx.stroke();

    ctx.strokeStyle = '#6e6a61';
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const slot = i / 20;
      if (i === 0) ctx.moveTo(x(slot), y(exampleValue(slot)));
      else ctx.lineTo(x(slot), y(exampleValue(slot)));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    for (const slot of [0, 3]) {
      const height = y(exampleValue(slot));
      ctx.fillStyle = ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x(slot), floor);
      ctx.lineTo(x(slot), height);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x(slot), height, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(exampleValue(slot).toFixed(2), x(slot), height - 13);
      ctx.fillText(slot === 0 ? '0 ms' : '167 ms', x(slot), 185);
    }

    const target = y(exampleValue(newSlot));
    const eased = progress * progress * (3 - 2 * progress);
    const marker = floor + (target - floor) * eased;
    ctx.fillStyle = ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x(newSlot), floor);
    ctx.lineTo(x(newSlot), marker);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x(newSlot), marker, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText('111 ms', x(newSlot), 185);
    if (progress === 1) ctx.fillText('≈ ' + exampleValue(newSlot).toFixed(2), x(newSlot), target - 13);
  }

  if (reduced) {
    draw(1);
    return;
  }
  const start = performance.now();
  const animate = now => {
    if (signal.aborted) return;
    const progress = Math.min(1, (now - start) / 1500);
    draw(progress);
    if (progress < 1) requestAnimationFrame(animate);
  };
  animate(start);
}


async function playLesson(id, signal, reduced) {
  if (id === 'V-ARMA') return playArma(signal, reduced);
  if (id === 'D-convolve') return playConvolution(signal, reduced);
  if (id === 'V-rational-rate') return playRateConversion(signal, reduced);
  const [, , mode, before, after, result] = dspLessons[id];
  if (mode === 'wire') return playProcessScene(id, signal, {
    stage: lessonStage,
    status: lessonResult,
    reduced,
    hold: holdLesson,
  });
  const scale = Math.max(...before, ...after);

  if (id === 'V-signal-d') {
    const displayReading = () => {
      lessonStage.replaceChildren(buildLessonPose('Reading number below, measured value above each dot', before, 'stem', scale, false, id));
      lessonResult.textContent = discreteReading[readingStep];
    };
    readingStep = 0;
    displayReading();
    if (reduced) {
      lessonResult.textContent = discreteReading.join(' ');
      return;
    }
    for (const step of [1, 2]) {
      if (!await holdLesson(readingStep === 0 ? 3600 : 5300, signal)) return;
      readingStep = step;
      displayReading();
    }
    lessonResult.textContent = discreteReading.slice(1).join(' ');
    return;
  }

  const initialMode = mode === 'sample' ? 'wave' : mode;
  const inputLabel = mode === 'wave' ? 'Read the curve' : 'Input';
  const input = buildLessonPose(inputLabel, before, initialMode, scale, false, id);
  lessonStage.replaceChildren(input);
  lessonResult.textContent = '';
  if (!reduced && !await holdLesson(1500, signal)) return;

  const outputMode = mode === 'sample' ? 'stem' : mode;
  const outputLabel = mode === 'sample' ? 'Samples on the clock grid'

    : mode === 'wave' ? 'Look at the highlighted position' : 'Output';
  const output = buildLessonPose(outputLabel, after, outputMode, scale, true, id);
  lessonStage.append(output);
  if (!reduced && outputMode === 'stem') {
    lessonResult.textContent = sampleProcess[id];
    animateStems(output.querySelector('canvas'), id, before, after, scale, signal);
    if (!await holdLesson(3300, signal)) return;
  }
  lessonResult.textContent = [sampleProcess[id], result].filter(Boolean).join(' ');
}

function selectLesson(animate = false) {
  lessonRun.abort();
  lessonRun = new AbortController();
  showFullLessonButton.hidden = !animate;
  const id = lessonPicker.value;
  const index = lessonOrder.indexOf(id);
  const chapter = dspStudyPath.find(part => part.ids.includes(id));
  lessonContext.textContent = chapter.context;
  previousLesson.disabled = index === 0;
  nextLesson.disabled = index === lessonOrder.length - 1;
  nextLesson.textContent = nextLesson.disabled ? 'Next' : 'Next · ' + dspLessons[lessonOrder[index + 1]][0];
  const [title, explanation] = dspLessons[id];
  lessonTitle.textContent = title;
  document.querySelector('#convolution-walkthrough').hidden = id !== 'D-convolve';
  const [meaning, payoff] = dspDefinitions[id];
  lessonDefinition.hidden = false;
  lessonDefinitionText.textContent = meaning;
  lessonDefinitionPayoff.textContent = payoff;
  lessonExplanation.textContent = explanation;
  const flowNotation = {
    'S-graph': 'x[n] is the input at tick n. y[n] is its output.',
    'S-run': 's[n] is the stored sample before tick n runs.',
    'O-series': 'u[n] is the signal between the two gains.',
    'O-parallel': 'Σ adds the samples that arrive from both branches.',
    'O-feedback': 'Read each tick from left to right. The blue memory box holds the previous output. z⁻¹ carries the current output forward by one tick.',
    'O-step': 's[n] is the stored sample at tick n. Σ adds it to the new input.',
    'O-realize': 'z⁻¹ delays a sample by one tick. Both paths start with zero in memory.',
  };
  lessonGuide.textContent = flowNotation[id] ?? lessonReading[id];
  void playLesson(id, lessonRun.signal, !animate || reducedLessonMotion.matches);
}

lessonBench.hidden = false;
lessonPicker.addEventListener('change', () => selectLesson());
playLessonButton.addEventListener('click', () => selectLesson(true));
showFullLessonButton.addEventListener('click', () => selectLesson());
function moveAlongStudyPath(offset) {
  const id = lessonOrder[lessonOrder.indexOf(lessonPicker.value) + offset];
  if (!id) return;
  lessonPicker.value = id;
  selectLesson();
}
previousLesson.addEventListener('click', () => moveAlongStudyPath(-1));
nextLesson.addEventListener('click', () => moveAlongStudyPath(1));
lessonPicker.value = lessonOrder[0];
selectLesson();

