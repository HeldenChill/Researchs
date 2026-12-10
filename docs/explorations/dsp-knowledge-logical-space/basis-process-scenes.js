// Each scene keeps earlier evidence visible as the next part of the operation appears.
const dspProcessScenes = {
  'V-port': [
    {caption:'A continuous waveform carries a value at every time. A sequence carries values only at its sample indices.', traces:[{label:'Waveform at source', values:[1,3,2,4], curve:true}]},
    {caption:'The sampler reads the curve at four clock ticks. Its output now has the type the receiving port expects.', traces:[{label:'Waveform at source',values:[1,3,2,4],curve:true},{label:'Sequence at receiving port',values:[1,3,2,4]}]},
  ],
  'V-adder': [
    {caption:'The two signals share one clock. Compare only stems in the same column.', traces:[{label:'Sensor A',values:[1,2,3]},{label:'Sensor B',values:[3,0,1]}], max:4},
    {caption:'At index 0, add 1 and 3. At index 1, add 2 and 0. At index 2, add 3 and 1.', traces:[{label:'Sensor A',values:[1,2,3]},{label:'Sensor B',values:[3,0,1]},{label:'Sum at each index',values:[4,2,4]}], max:4},
  ],
  'V-encoder': [
    {caption:'A two-bit word has a 2s place and a 1s place. Turn on the places whose values sum to the level index.', equations:['2s place        1s place']},
    {caption:'Level 2 uses only the 2s place. Level 3 uses both. Level 0 leaves both off.', equations:['0 = 0×2 + 0×1  →  00','2 = 1×2 + 0×1  →  10','3 = 1×2 + 1×1  →  11'], sequential:true},
  ],
  'S-graph': [
    {caption:'The saved diagram sets the path and the gain.', nodes:[['x[n]',0,0],['×2',1,0,'gain'],['y[n]',2,0]], links:[[0,1],[1,2]], math:'y[n] = 2x[n]'},
    {caption:'Change the coefficient. The signal follows the same path.', nodes:[['x[n] = 2',0,0],['×3',1,0,'gain'],['y[n] = 6',2,0]], links:[[0,1],[1,2]], math:'y[n] = 3x[n] = 3 · 2 = 6'},
  ],
  'S-run': [
    {caption:'Read the stored sample before writing the incoming sample.', nodes:[['s[n] = 2',1,0,'memory'],['y[n] = 2',2,0]], links:[[0,1]], math:'y[n] = s[n]'},
    {caption:'The incoming sample becomes the memory for the next tick.', nodes:[['x[n] = 5',0,0],['s[n+1] = 5',1,0,'memory']], links:[[0,1]], math:'s[n+1] = x[n] = 5'},
  ],

  'S-domain': [
    {caption:'A 2 ms interval gives readings at 0, 2, and 4 ms. The device can represent only the heights 0 and 1.', traces:[{label:'Clock interval 2 ms',values:[0,null,1,null,0],ticks:['0','1','2','3','4 ms']}], max:1},
    {caption:'A 1 ms interval adds readings at 1 and 3 ms. The two allowed heights stay the same.', traces:[{label:'Clock interval 2 ms',values:[0,null,1,null,0],ticks:['0','1','2','3','4 ms']},{label:'Clock interval 1 ms',values:[0,1,1,0,0],ticks:['0','1','2','3','4 ms']}], max:1},
  ],
  'O-series': [
    {caption:'The first gain turns the input into an intermediate signal.', nodes:[['x[n] = 2',0,0],['×3',1,0,'gain'],['u[n] = 6',2,0]], links:[[0,1],[1,2]], math:'u[n] = 3x[n] = 3 · 2 = 6'},
    {caption:'The second gain receives that intermediate signal.', nodes:[['x[n]',0,0],['×3',1,0,'gain'],['×2',2,0,'gain'],['y[n]',3,0]], links:[[0,1],[1,2,'u[n] = 6'],[2,3]], math:'y[n] = 2u[n] = 2 · 6 = 12'},
  ],
  'O-parallel': [
    {caption:'Both gains receive the same input sample.', nodes:[['x[n] = 2',0,0],['×3',1,-1,'gain'],['×2',1,1,'gain'],['a[n] = 6',2,-1],['b[n] = 4',2,1]], links:[[0,1],[0,2],[1,3],[2,4]], math:'a[n] = 3x[n] = 6;   b[n] = 2x[n] = 4'},
    {caption:'The adder combines the two branches.', nodes:[['x[n]',0,0],['×3',1,-1,'gain'],['×2',1,1,'gain'],['Σ',2,0,'sum'],['y[n]',3,0]], links:[[0,1],[0,2],[1,3,'6'],[2,3,'4'],[3,4]], math:'y[n] = a[n] + b[n] = 6 + 4 = 10'},
  ],
  'O-feedback': [
    {caption:'Tick 0. Start with 2 already stored. The feedback path halves it to 1, then the adder combines it with the new input 3.', nodes:[['x[0] = 3',0,-1],['y[−1] = 2',0,1,'memory'],['×0.5',1,1,'gain'],['Σ',2,0,'sum'],['y[0] = 4',3,0]], links:[[0,3],[1,2],[2,3,'1'],[3,4]], math:'y[0] = x[0] + 0.5 · y[−1] = 3 + 1 = 4'},
    {caption:'Between ticks, save output 4 in the delay. That same value becomes the stored output used on tick 1.', nodes:[['y[0] = 4',0,0],['z⁻¹',1,0,'memory'],['4 at tick 1',2,0]], links:[[0,1],[1,2]], math:'Stored for tick 1 = y[0] = 4'},
    {caption:'Tick 1. The new input is 1. The saved 4 returns through the same feedback path and contributes 2. The new output is 3.', nodes:[['x[1] = 1',0,-1],['y[0] = 4',0,1,'memory'],['×0.5',1,1,'gain'],['Σ',2,0,'sum'],['y[1] = 3',3,0]], links:[[0,3],[1,2],[2,3,'2'],[3,4]], math:'y[1] = x[1] + 0.5 · y[0] = 1 + 2 = 3'},
  ],
  'O-step': [
    {caption:'Read the old memory, then calculate the output.', nodes:[['x[n] = 5',0,-1],['s[n] = 2',0,1,'memory'],['Σ',1,0,'sum'],['y[n] = 7',2,0]], links:[[0,2],[1,2],[2,3]], math:'y[n] = x[n] + s[n] = 5 + 2 = 7'},
    {caption:'After the read, save the input for the next tick.', nodes:[['x[n] = 5',0,0],['s[n+1] = 5',2,0,'memory']], links:[[0,1]], math:'s[n+1] = x[n] = 5'},
  ],
  'O-realize': [
    {caption:'Each path contains one delay and one gain, in opposite orders.', nodes:[['x[n]',0,-1],['z⁻¹',1,-1,'memory'],['×2',2,-1,'gain'],['y₁[n]',3,-1],['x[n]',0,1],['×2',1,1,'gain'],['z⁻¹',2,1,'memory'],['y₂[n]',3,1]], links:[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7]], math:'y₁[n] = 2x[n−1];   y₂[n] = 2x[n−1]'},
    {caption:'An input of 3 at tick 0 gives 6 at tick 1 in both paths.', equations:['y₁[1] = y₂[1] = 2 · x[0] = 6']},
  ],

  'O-encode': [
    {caption:'Go through the original indices in order. For each one, write a two-bit word. Keep the initial zero when needed.', equations:['3 = 1×2 + 1×1  →  11','1 = 0×2 + 1×1  →  01','2 = 1×2 + 0×1  →  10'], sequential:true},
  ],
  'D-impulse': [
    {caption:'This is the short echo circuit. One path plays the current input. The other plays the previous input once. The adder’s output goes to the speaker.', nodes:[
      ['x[n]',0,-1],['x[n−1]',0,1,'memory'],['Σ',1,0,'sum'],['y[n]',2,0],
    ], links:[[0,2],[1,2],[2,3]], math:'y[n] = x[n] + x[n−1]'},
    {caption:'Play a single 1 into the short echo. The output at tick 0 is 1. At tick 1 the input is already quiet, but the delayed copy plays. At tick 2 both paths are quiet.', traces:[
      {label:'One test pulse',values:[1,0,0]},
      {label:'What you hear',values:[1,1,0]},
    ],max:5},
    {caption:'We call this saved output the impulse response, h. The index counts ticks after the test pulse, so h[1] = 1 means you hear a 1 one tick later. Save the two sounds together as the response to one unit of input.', traces:[
      {label:'Saved response to one pulse',values:[1,1,0]},
    ],max:5},
    {caption:'Predict a louder sound without running the circuit again. Play 2 at tick 0. Both paths carry twice as much sound, so double the saved pattern. You hear 2 now and 2 one tick later.', traces:[
      {label:'Saved unit response',values:[1,1,0]},
      {label:'Response to 2 at tick 0',values:[2,2,0]},
    ],max:5},
    {caption:'Compare these rows as two separate tests of the same circuit. Top: send one 1 at tick 0 and hear 1 now and 1 one tick later. Bottom: send one 3 at tick 1 and hear 3 now and 3 one tick later. Each test sends only one input sample.', traces:[
      {label:'Unit test: 1 at tick 0 gives [1, 1, 0]',values:[1,1,0]},
      {label:'New test: 3 at tick 1 gives [0, 3, 3]',values:[0,3,3],shift:1},
    ],max:5},
    {caption:'Now send one recording with two inputs: 2 at tick 0 and 3 at tick 1. The two middle rows show the output each input contributes. At tick 1, the earlier 2 arrives as an echo and the new 3 plays directly. Add those to hear 5. This is why we saved the unit test: its response lets us predict the output of any recording through this circuit.', traces:[
      {label:'Recording sent in',values:[2,3,0]},
      {label:'Output contributed by the first input: 2',values:[2,2,0]},
      {label:'Output contributed by the second input: 3',values:[0,3,3]},
      {label:'Total output: add the contributions by tick',values:[2,5,3]},
    ],max:5},
  ],
  'D-z': [
    {caption:'Use the same sounds as the convolution lesson. The input is 2 at tick 0, 3 at tick 1, and zero everywhere else.', traces:[{label:'Original sound',values:[2,3,0]}], max:5},
    {caption:'Turn each sample into a term. Its value is the coefficient, and its tick n gives the power z⁻ⁿ. Keep z as a variable while you work with the terms.', equations:['Tick 0:  2 · z⁰ = 2','Tick 1:  3 · z⁻¹','X(z) = 2 + 3z⁻¹'], sequential:true},
    {caption:'Watch the echo copy move one tick right. Both values stay the same. Multiplying by z⁻¹ changes the tick of every term: 2 becomes 2z⁻¹, and 3z⁻¹ becomes 3z⁻².', traces:[
      {label:'Original sound',values:[2,3,0]},
      {label:'Echo copy',values:[0,2,3],shift:1},
    ], max:5},
    {caption:'Add sounds in the same column. At tick 1, the new 3 and delayed 2 meet to make 5. At tick 2, only the echo remains.', traces:[
      {label:'Original sound',values:[2,3,0]},
      {label:'Echo copy',values:[0,2,3],shift:1},
      {label:'Sound you hear',values:[2,5,3]},
    ], max:5},
    {caption:'In the Z domain, adding samples at the same tick means collecting terms with the same power. One multiplier now describes the whole echo rule.', equations:[
      'Y(z) = X(z) + z⁻¹X(z)',
      '= (1 + z⁻¹)X(z)',
      '= 2 + 5z⁻¹ + 3z⁻²',
    ], sequential:true},
    {caption:'Switch circuits here. The short echo from Impulse response reads the previous input x[n−1], so its test pulse plays twice. This repeating echo reads the previous output y[n−1], so each echo can produce another echo. We set the return gain to 0.5 to make each repeat half as strong. The same one-pulse test will measure this new circuit’s response.', nodes:[
      ['x[n]',0,-1],['y[n−1]',0,1,'memory'],['×0.5',1,1,'gain'],['Σ',2,0,'sum'],['y[n]',3,0],
    ], links:[[0,3],[1,2],[2,3],[3,4]], math:'y[n] = x[n] + 0.5 · y[n−1]'},
    {caption:'Start with 0 in the return path. At tick 0, send a pulse of 1 at full strength. The return path contributes 0.5 × 0 = 0, so the first output is 1.', traces:[
      {label:'Sound sent in',values:[1,0,0,0,0]},
      {label:'Sound you hear',values:[1,null,null,null,null]},
    ], max:1},
    {caption:'Tick 1. The input is now quiet. The previous output was 1, so you hear 0 + half of 1 = ½.', traces:[
      {label:'Sound sent in',values:[1,0,0,0,0]},
      {label:'Sound you hear',values:[1,.5,null,null,null],revealFrom:1},
    ], max:1},
    {caption:'Tick 2. The previous output was ½, so you hear 0 + half of ½ = ¼. Each later tick halves the last output. This full sequence of outputs to one unit pulse is the impulse response. We call its value at tick n h[n]. For example, h[2] = ¼.', traces:[
      {label:'Sound sent in',values:[1,0,0,0,0]},
      {label:'Sound you hear after one pulse',values:[1,.5,.25,.125,.0625],revealFrom:2},
    ], max:1},
    {caption:'Save that response. Now try a different input: a test signal that doubles every tick. Here z = 2 and the test signal is p[n] = 2ⁿ. The plot shows four ticks from a signal that extends in both directions.', traces:[
      {label:'Probe p[n]',values:[1,2,4,8]},
    ],max:8},
    {caption:'Compare the probes at the same ticks. At tick 2 the original is 4, the one-tick copy reads 2 from tick 1, and the two-tick copy reads 1 from tick 0. The same fractions hold at every tick: one delay gives ½, two delays give ¼. For a probe zⁿ, those fractions are z⁻¹ and z⁻².', traces:[
      {label:'Original probe',values:[1,2,4,8]},
      {label:'Probe delayed one tick',values:[.5,1,2,4]},
      {label:'Probe delayed two ticks',values:[.25,.5,1,2]},
    ],max:8},
    {caption:'Bring back the saved pulse response. Each column describes one copy of the probe: how far it is delayed, how loud the circuit makes it, and how much it contributes compared with the original probe. Read down the tick 2 column: the circuit gives that copy strength ¼, and its two-tick delay gives another factor of ¼.', table:{
      columns:['Delay in ticks','0','1','2','3','…'],
      rows:[
        ['Circuit strength h[n]','1','½','¼','⅛','…'],
        ['Probe factor z⁻ⁿ at z = 2','1','½','¼','⅛','…'],
        ['Multiply both factors','1','¼','1/16','1/64','…'],
      ],
    }},
    {caption:'Add the contributions of all delayed copies. The output probe has the same shape, scaled by that total. Keep z as a variable and the total becomes H(z), the Z transform of the entire pulse response.', equations:[
      'H(2) = 1 + ¼ + 1/16 + 1/64 + … = 4/3',
      'H(z) = 1 + ½z⁻¹ + ¼z⁻² + ⅛z⁻³ + …',
    ], sequential:true},
    {caption:'Try z = ½. The weights double each tick. At tick 2, multiply the same output ¼ by the new weight 4 to get 1. Every tick now contributes 1. The next lesson shows which values of z make the sum settle.', traces:[{label:'Impulse response h[n]',values:[1,.5,.25,.125,.0625]},{label:'Terms at z = ½',values:[1,1,1,1,1]}], max:1},
  ],
  'D-inverse-z': [
    {caption:'Outside radius 0.5, the expression expands into a series in negative powers of z.', equations:['1 / (1 − 0.5z⁻¹)','= 1 + 0.5z⁻¹ + 0.25z⁻² + …'], sequential:true},
    {caption:'Read each coefficient at the index given by its exponent. The next values keep halving.', traces:[{label:'Right-sided sequence',values:[1,.5,.25,.125,.0625]}],max:1},
  ],
  'D-dtft': [
    {caption:'Set both branches of the short echo to half gain. At z = 1 all powers of z are 1, so the two taps add. A steady input stays at 1 after the echo arrives.', traces:[
      {label:'Steady input',values:[1,1,1,1,1]},
      {label:'Two-tap average',values:[.5,1,1,1,1]},
    ],max:1},
    {caption:'At z = −1 successive powers alternate in sign. The two taps cancel. Once both paths carry sound, each +1 meets a delayed −1 or vice versa.', traces:[
      {label:'Alternating input',values:[1,-1,1,-1,1]},
      {label:'Two-tap average',values:[.5,0,0,0,0]},
    ],max:1},
    {caption:'These are two points on the unit circle. Sweep the angle from 0 to π to see what fraction of a tone survives between them.', traces:[
      {label:'Output amplitude for unit input',values:[1,.924,.707,.383,0],ticks:['0','π/4','π/2','3π/4','π']},
    ],max:1},
  ],
  'D-properties': [
    {caption:'You want the output at the center tick. At that moment the two blue readings have arrived.', traces:[{label:'Available by tick n',values:[3,2,null],ticks:['n−1','n','n+1']}],max:4},
    {caption:'The proposed rule y[n] = x[n+1] reaches into the empty position to the right. That sample arrives later, so this rule is noncausal.', traces:[{label:'Rule reaches one tick ahead',values:[3,2,4],ticks:['n−1','n','n+1'],accent:2}],max:4},
  ],
  'D-design': [
    {caption:'Try averaging adjacent inputs. For a constant input, both samples are 1, so the average stays 1.', traces:[{label:'Constant input',values:[1,1,1,1]},{label:'Two-sample average after startup',values:[null,1,1,1]}],max:1},
    {caption:'Now feed in alternating +1 and −1. Every neighboring pair adds to zero. The candidate passes these two target checks.', traces:[{label:'Alternating input',values:[1,-1,1,-1]},{label:'Two-sample average after startup',values:[null,0,0,0]}],max:1},
  ],
  'D-rate-spectrum': [
    {caption:'A slow cosine and a faster cosine differ on the original clock. Compare the stems at odd positions.', traces:[{label:'Original: π/4 per tick',values:[1,.707,0,-.707,-1,-.707,0,.707,1]},{label:'Original: 3π/4 per tick',values:[1,-.707,0,.707,-1,.707,0,-.707,1]}],max:1},
    {caption:'Keep only the even positions. Both outputs are now 1, 0, −1, 0, 1. The discarded positions held the evidence that distinguished them.', traces:[{label:'After downsampling: first cosine',values:[1,null,0,null,-1,null,0,null,1]},{label:'After downsampling: second cosine',values:[1,null,0,null,-1,null,0,null,1]}],max:1},
  ],
  'B-LTI': [
    {caption:'Test linearity with an input of 1 + 2. Doubling the sum gives the same result as doubling the parts and adding them.', equations:['2 × (1 + 2) = 6','(2 × 1) + (2 × 2) = 6'], sequential:true},
    {caption:'Test time invariance on the same gain. Shifting first or doubling first puts the same value at the same index.', traces:[{label:'Shift, then double',values:[0,4,0]},{label:'Double, then shift',values:[0,4,0]}],max:4},
  ],
  'B-BIBO': [
    {caption:'Imagine every input must stay between −2 and +2. Each tap takes half of one input, so each contribution lies between −1 and +1.', axis:{lo:-2,hi:2,bands:[[-2,2,'Input bound'],[-1,1,'One weighted tap']]}},
    {caption:'Even if both contributions hit their maximum together, their sum is at most 2 in magnitude. The output stays inside the outer band.', axis:{lo:-2,hi:2,bands:[[-1,1,'Each contribution'],[-2,2,'Sum of two contributions']]}},
  ],
  'B-ROC': [
    {caption:'Keep a running total of the weighted terms from the previous lesson. At z = 2 the total approaches 4/3. At z = ½ each tick adds another 1, so the total keeps growing.', traces:[{label:'Running sum at z = 2',values:[1,1.25,1.3125,1.328125,1.33203125]},{label:'Running sum at z = ½',values:[1,2,3,4,5]}],max:5},
    {caption:'The unshaded inner disk shows radii that do not satisfy |z| > 0.5. The green region outside it is where the transform converges.', circle:{inner:.5,outer:false}},
    {caption:'Trace the unit circle at radius 1. Every point on it lies outside the radius-0.5 disk, so the frequency response can be read there.', circle:{inner:.5,outer:true}},
  ],
  'B-sampling': [
    {caption:'At 4 samples per second the Nyquist limit is 2 Hz. A 3 Hz tone is beyond the limit and folds to 1 Hz.', axis:{lo:0,hi:4,bands:[[0,2,'Representable at 4 samples/s']],marks:[[3,'3 Hz tone'],[1,'1 Hz alias']]}},
    {caption:'At 8 samples per second the limit is 4 Hz. The same 3 Hz tone now lies inside the representable band.', axis:{lo:0,hi:4,bands:[[0,4,'Representable at 8 samples/s']],marks:[[3,'3 Hz tone']]}},
  ],
  'B-design': [
    {caption:'For this frequency, a passing filter needs magnitude 0.95 or more.', axis:{lo:.8,hi:1,bands:[[.95,1,'Accepted magnitudes']]}},
    {caption:'The candidate lands at 0.90, outside the accepted interval. This frequency alone is enough for it to fail.', axis:{lo:.8,hi:1,bands:[[.95,1,'Accepted magnitudes']],marks:[[.9,'Candidate 0.90']]}},
  ],
  'B-rate': [
    {caption:'The original grid can represent digital frequencies up to π. After halving the rate, only the lowest half fits without folding.', axis:{lo:0,hi:1,end:'π',bands:[[0,1,'Original band'],[0,.5,'Fits after halving the rate']]}},
    {caption:'Low-pass filter first to attenuate the upper half. Then remove alternate samples, so less of that upper band folds into the output.', axis:{lo:0,hi:1,end:'π',bands:[[0,.5,'Keep'],[.5,1,'Attenuate before discarding samples']]}},
  ],
};



function paintProcessScene(canvas, scene, progress) {
  const ctx = canvas.getContext('2d');
  const ink = '#12171D';
  const muted = '#434E59';
  const blue = '#1D4ED8';
  const green = '#0F766E';
  const rule = '#D6D2C8';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '23px system-ui, sans-serif';
  ctx.lineWidth = 2;

  const line = (x1,y1,x2,y2,color = rule) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  };
  const dot = (x,y,color, radius = 5) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,radius,0,Math.PI*2);
    ctx.fill();
  };
  const text = (message,x,y,color = ink) => {
    ctx.fillStyle = color;
    ctx.fillText(message,x,y);
  };

  if (scene.traces) {
    const max = scene.max ?? Math.max(1,...scene.traces.flatMap(trace => trace.values.map(value => Math.abs(value ?? 0))));
    const signed = scene.traces.some(trace => trace.values.some(value => value < 0));
    const plotX = (index,count) => 52 + index*636/(count-1 || 1);
    scene.traces.forEach((trace,row) => {
      const base = 99 + row*140;
      const posY = value => base - (signed ? 31 : 52)*value/max;
      ctx.textAlign = 'left';
      text(trace.label,24,26+row*140);
      line(34,base,710,base,muted);
      const rowColor = trace.shift || (row === scene.traces.length-1 && scene.traces.length > 1) ? green : blue;
      const reveal = row === scene.traces.length-1 ? progress : 1;
      const shift = (trace.shift ?? 0) * (1 - reveal * reveal * (3 - 2 * reveal));
      if (trace.curve) {
        ctx.strokeStyle = rowColor;
        ctx.beginPath();
        ctx.moveTo(plotX(0,trace.values.length),posY(trace.values[0]));
        for (let i=1;i<trace.values.length;i++) {
          const x0 = plotX(i-1,trace.values.length), x1 = plotX(i,trace.values.length);
          ctx.bezierCurveTo((x0+x1)/2,posY(trace.values[i-1]),(x0+x1)/2,posY(trace.values[i]),x1,posY(trace.values[i]));
        }
        ctx.stroke();
      }
      trace.values.forEach((value,index) => {
        const x = plotX(index,trace.values.length);
        ctx.textAlign = 'center';
        ctx.font = '17px system-ui, sans-serif';
        const ticksY = base + (signed ? 50 : 19);
        text(trace.ticks?.[index] ?? String(index),x,ticksY,muted);
        if (value === null) return;
        if (shift && index < trace.shift) return;
        const sampleX = plotX(index - shift,trace.values.length);
        const local = trace.shift || index < (trace.revealFrom ?? 0)
          ? 1
          : Math.max(0,Math.min(1,reveal*1.55-index*.55/trace.values.length));
        const color = index === trace.accent ? '#B45309' : rowColor;
        if (local === 0 && !trace.curve) return;
        const y = posY(value*local);
        if (!trace.curve) line(sampleX,base,sampleX,y,color);
        dot(sampleX,trace.curve ? posY(value) : y,color);
        if (!trace.curve && local === 1) text(Number(value.toFixed(3)),sampleX,y + (value < 0 ? 15 : -9),color);
      });
      ctx.font = '23px system-ui, sans-serif';
    });
  } else if (scene.axis) {
    const axis = scene.axis;
    const x = number => 64 + (number-axis.lo)*614/(axis.hi-axis.lo);
    ctx.textAlign = 'left';
    axis.bands.forEach(([from,to,label],index) => {
      const y = 44 + index*52;
      ctx.fillStyle = index === 0 ? '#e8eeff' : '#e4f3ed';
      ctx.fillRect(x(from),y,x(to)-x(from),18);
      line(x(from),y+18,x(to),y+18,index === 0 ? blue : green);
      text(label,64,y-7);
    });
    const base = 161;
    line(x(axis.lo),base,x(axis.hi),base,muted);
    ctx.textAlign = 'center';
    text(axis.lo,x(axis.lo),base+33,muted);
    text(axis.end ?? axis.hi,x(axis.hi),base+33,muted);
    (axis.marks ?? []).forEach(([value,label],i) => {
      const y = base - 24*progress;
      line(x(value),base,x(value),y,i ? green : '#B45309');
      dot(x(value),y,i ? green : '#B45309',6);
      if (progress > .7) text(label,x(value),y-10,i ? green : '#B45309');
    });
  } else if (scene.circle) {
    const center = [370,115];
    const scale = 82;
    ctx.fillStyle = '#e4f3ed';
    ctx.fillRect(190,7,360,216);
    dot(...center,'#f5f1e8',scene.circle.inner*scale);
    line(190,115,550,115,muted);
    line(370,7,370,223,muted);
    ctx.beginPath();
    ctx.arc(...center,scene.circle.inner*scale,0,Math.PI*2);
    ctx.strokeStyle = '#B45309';
    ctx.stroke();
    ctx.textAlign = 'left';
    text('r = 0.5',427,103,'#B45309');
    text('Re z',561,122,muted);
    text('Im z',383,24,muted);
    if (scene.circle.outer) {
      ctx.beginPath();
      ctx.arc(...center,scale,0,Math.PI*2*progress);
      ctx.strokeStyle = blue;
      ctx.lineWidth = 3;
      ctx.stroke();
      if (progress > .7) text('r = 1',458,155,blue);
    }
  }
}

let flowId = 0;

function renderProcessFlow(figure, scene, reduced, signal) {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const element = (name, attributes = {}, content) => {
    const node = document.createElementNS(svgNamespace,name);
    for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const arrowId = 'dsp-flow-arrow-' + ++flowId;
  const columns = Math.max(...scene.nodes.map(node => node[1])) || 1;
  const branched = scene.nodes.some(node => node[2] !== 0);
  const width = 740;
  const height = branched ? 198 : 96;
  const centerY = height/2;
  const nodes = scene.nodes.map(([label,column,row,kind]) => ({
    label, kind, x: 95+column*550/columns, y: centerY+row*58,
    half: kind === 'sum' ? 18 : Math.max(29,label.length*6.7+12),
  }));
  const svg = element('svg',{
    viewBox:'0 0 '+width+' '+height,
    class:'process-flow',
    role:'img',
    'aria-label':scene.math || scene.caption,
  });
  const defs = element('defs');
  const marker = element('marker',{
    id:arrowId, viewBox:'0 0 10 10', refX:9, refY:5, markerWidth:7, markerHeight:7, orient:'auto',
  });
  marker.append(element('path',{d:'M 0 1 L 9 5 L 0 9 Z',class:'process-arrowhead'}));
  defs.append(marker);
  svg.append(defs);
  const paths = [];
  for (const [source,target,label] of scene.links) {
    const from = nodes[source], to = nodes[target];
    const forward = to.x >= from.x;
    let x1 = from.x+(forward ? from.half : -from.half);
    let x2 = to.x+(forward ? -to.half : to.half);
    const y1 = from.y;
    const portOffset = to.kind === 'sum' && from.y !== to.y ? Math.sign(from.y-to.y)*8 : 0;
    const y2 = to.y+portOffset;
    let d;
    let elbow = (x1+x2)/2;
    if (!forward && y1 !== y2 && from.x === Math.max(...nodes.map(node => node.x))) {
      x1 = from.x+from.half;
      elbow = Math.min(width-13,x1+28);
      d = 'M '+x1+' '+y1+' H '+elbow+' V '+y2+' H '+x2;
    } else if (y1 === y2) {
      d = 'M '+x1+' '+y1+' H '+x2;
    } else {
      const direction = forward ? 1 : -1;
      const bend = Math.min(11,Math.abs(elbow-x1),Math.abs(x2-elbow));
      const vertical = Math.sign(y2-y1);
      d = 'M '+x1+' '+y1+' H '+(elbow-direction*bend)
        +' Q '+elbow+' '+y1+' '+elbow+' '+(y1+vertical*bend)
        +' V '+(y2-vertical*bend)+' Q '+elbow+' '+y2+' '+(elbow+direction*bend)+' '+y2+' H '+x2;
    }
    const path = element('path',{d,class:'process-flow-edge','marker-end':'url(#'+arrowId+')'});
    paths.push(path);
    svg.append(path);
    if (label) {
      const above = y1 === y2 || y1 < y2;
      svg.append(element('text',{x:(x1+elbow)/2,y:y1+(above ? -11 : 20),class:'process-edge-label'},label));
    }
  }
  for (const node of nodes) {
    const group = element('g',{class:'process-flow-node '+(node.kind ? 'is-'+node.kind : 'is-signal')});
    if (node.kind === 'sum') {
      group.append(element('circle',{cx:node.x,cy:node.y,r:node.half}));
    } else if (node.kind) {
      group.append(element('rect',{x:node.x-node.half,y:node.y-18,width:node.half*2,height:36,rx:3}));
    }
    group.append(element('text',{x:node.x,y:node.y},node.label));
    svg.append(group);
  }
  figure.append(svg);

  if (!reduced && paths.length) {
    const dot = element('circle',{r:4.5,class:'process-flow-dot','aria-hidden':'true'});
    svg.append(dot);
    const start = performance.now();
    const animate = now => {
      if (signal.aborted) return;
      const progress = (now-start)/450;
      const path = paths[Math.floor(progress)];
      if (!path) {
        dot.remove();
        return;
      }
      const point = path.getPointAtLength((progress%1)*path.getTotalLength());
      dot.setAttribute('cx',point.x);
      dot.setAttribute('cy',point.y);
      requestAnimationFrame(animate);
    };
    animate(start);
  }

  const source = document.createElement('details');
  source.className = 'process-mermaid';
  const summary = document.createElement('summary');
  summary.textContent = 'Mermaid source';
  const pre = document.createElement('pre');
  const lines = ['flowchart LR'];
  scene.nodes.forEach(([label,,,kind],i) => {
    const escaped = label.replaceAll('"','&quot;');
    lines.push('  N'+i+(kind === 'sum' ? '(("'+escaped+'"))' : '["'+escaped+'"]'));
  });
  scene.links.forEach(([from,to,label]) => {
    lines.push('  N'+from+' -->'+(label ? '|"'+label.replaceAll('"','&quot;')+'"|' : '')+' N'+to);
  });
  pre.textContent = lines.join('\n');
  source.append(summary,pre);
  return source;
}


async function playProcessScene(id, signal, {stage, status, reduced, hold}) {
  const scenes = dspProcessScenes[id];
  if (!scenes) throw new Error('Missing visual process for ' + id);
  stage.replaceChildren();
  status.textContent = '';
  for (const [index, scene] of scenes.entries()) {
    if (signal.aborted) return;
    const figure = document.createElement('figure');
    figure.className = 'process-scene';
    const caption = document.createElement('figcaption');
    caption.textContent = scene.caption;
    figure.append(caption);
    stage.append(figure);
    if (scene.nodes) {
      const source = renderProcessFlow(figure,scene,reduced,signal);
      const math = document.createElement('p');
      math.className = 'process-equation process-flow-equation';
      math.textContent = scene.math;
      figure.append(math,source);
    } else if (scene.table) {
      const table = document.createElement('table');
      table.className = 'convolution-table';
      table.setAttribute('aria-label','Feedback response and probe weights by delay');
      const header = table.createTHead().insertRow();
      for (const label of scene.table.columns) {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = label;
        header.append(cell);
      }
      const body = table.createTBody();
      figure.append(table);
      for (const [label, ...values] of scene.table.rows) {
        const row = body.insertRow();
        const heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = label;
        row.append(heading);
        for (const [column, value] of values.entries()) {
          const cell = row.insertCell();
          cell.textContent = value;
          if (column === 2) cell.classList.add('is-active');
        }
        if (!reduced && !await hold(1500,signal)) return;
      }
    } else if (scene.equations) {
      for (const equation of scene.equations) {
        if (signal.aborted) return;
        const line = document.createElement('p');
        line.className = 'process-equation';
        line.textContent = equation;
        figure.append(line);
        if (!reduced && scene.sequential && !await hold(760,signal)) return;
      }
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 740;
      canvas.height = scene.traces ? scene.traces.length*140 + 12 : 235;
      canvas.setAttribute('role','img');
      const traceText = scene.traces?.map(trace => trace.label + ': ' + trace.values.map(value => value ?? 'no sample').join(', ')).join('. ');
      canvas.setAttribute('aria-label',traceText || scene.caption);
      figure.append(canvas);
      const start = performance.now();
      const animate = now => {
        if (signal.aborted) return;
        const progress = reduced ? 1 : Math.min(1,(now-start)/1150);
        paintProcessScene(canvas,scene,progress);
        if (progress < 1) requestAnimationFrame(animate);
      };
      animate(start);
    }
    if (!reduced && index < scenes.length-1 && !await hold(3900,signal)) return;
  }
}

