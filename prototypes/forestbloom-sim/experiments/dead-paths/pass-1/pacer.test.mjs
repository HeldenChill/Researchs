// Limiter tests, synthetic CPU and wall clocks only (never stresses the CPU).
// Run: node --test pacer.test.mjs            (current limiter)
//      PACER=./pacer-v2.mjs node --test pacer.test.mjs   (regression record against report 2's limiter)
import test from 'node:test';
import assert from 'node:assert/strict';
const { makePacer, PacerStop } = await import(process.env.PACER ?? './pacer.mjs');

function world() {
  const w = { t: 0, c: 0 };
  w.cpu = () => w.c;
  w.now = () => w.t;
  w.sleep = async (ms) => { w.t += ms; };
  w.work = (ms) => { w.c += ms; w.t += ms; };
  w.idle = (ms) => { w.t += ms; };
  return w;
}
const pacerOf = (w, extra = {}) => makePacer({ cpu: w.cpu, now: w.now, sleep: w.sleep, ...extra });

test('Codex regression: 720 ms burst inside the last second pauses', async () => {
  const w = world(), p = pacerOf(w);
  w.work(50); await p.tick();          // limiter sleeps 50 -> t = 100
  assert.equal(w.t, 100);
  w.idle(500);                           // t = 600
  w.work(720);                           // t = 1320, last second holds 720 ms CPU
  const t = w.t;
  await p.tick();
  assert.equal(p.state.pauses, 1, `peak ${p.report().peak1sMsUpperBound}`);
  assert.equal(p.state.sliceMs, 25);
  assert.ok(w.t - t >= 2000, 'rests at least 2 s');
  assert.ok(p.report().peak1sMsUpperBound >= 720);
});

test('exact 700 ms in the last second pauses', async () => {
  const w = world(), p = pacerOf(w);
  w.work(50); await p.tick();           // samples at 0, 50, 100
  w.idle(300);                           // t = 400
  w.work(700);                           // t = 1100; newest sample at or before 100 is (100, 50)
  await p.tick();
  assert.equal(p.state.pauses, 1);
});

test('known below-limit case does not pause', async () => {
  const w = world(), p = pacerOf(w);
  w.work(50); await p.tick();
  w.idle(300);
  w.work(640);                           // t = 1040; newest sample at or before 40 is (0,0) -> 690 ms upper bound
  await p.tick();
  assert.equal(p.state.pauses, 0, `peak ${p.report().peak1sMsUpperBound}`);
});

test('first partial second: burst before 1 s still pauses', async () => {
  const w = world(), p = pacerOf(w);
  w.work(720); await p.tick();
  assert.equal(p.state.pauses, 1);
  const r = p.report();
  assert.equal(r.peakFirstPartialSecondMs, 720);
  assert.equal(r.overrunLog[0].full, false);
});

test('irregular sampling: steady work stays under budget, peak is an upper bound', async () => {
  const w = world(), p = pacerOf(w);
  const steps = [7, 13, 29, 3, 41, 17, 11, 23, 5, 37];
  for (let i = 0; i < 300; i++) { w.work(steps[i % steps.length]); if (i % 3) w.idle(steps[(i + 4) % steps.length]); await p.tick(); }
  await p.finish();
  const r = p.report();
  assert.equal(r.pauses, 0);
  assert.ok(r.avgOneCpu <= 0.5 + 1e-9, `avg ${r.avgOneCpu}`);
  assert.ok(r.peak1sMsUpperBound < 700 && r.peakSpanMs >= 1000);
});

test('missing accounting pauses work, then resumes', async () => {
  const w = world();
  let fail = 0;
  const p = makePacer({ now: w.now, sleep: w.sleep, cpu: () => (fail-- > 0 ? NaN : w.cpu()) });
  fail = 2;
  const before = w.t;
  await p.tick();
  assert.equal(p.state.accountingFailures, 2);
  assert.ok(w.t - before >= 2000);
});

test('accounting that never returns stops', async () => {
  const w = world();
  let broken = false;
  const p = makePacer({ now: w.now, sleep: w.sleep, cpu: () => { if (broken) throw new Error('x'); return w.cpu(); }, maxAccountingRetries: 2 });
  broken = true;
  await assert.rejects(p.tick(), PacerStop);
});

test('final partial slice: finish rests to the budget', async () => {
  const w = world(), p = pacerOf(w);
  w.work(30); await p.tick();            // below the slice, no rest yet
  await p.finish();
  assert.ok(w.t >= 2 * w.c, `wall ${w.t} cpu ${w.c}`);
  assert.equal(p.state.pauses, 0);
});

test('final partial slice: finish still catches a burst', async () => {
  const w = world(), p = pacerOf(w);
  w.work(30); await p.tick();
  w.work(700);
  await p.finish();
  assert.equal(p.state.pauses, 1);
});

test('second overrun more than 10 s later stops the run', async () => {
  const w = world(), p = pacerOf(w);
  w.work(720); await p.tick();           // first overrun, paused
  for (let i = 0; i < 700; i++) { w.work(10); await p.tick(); } // long normal stretch, well over 10 s
  assert.ok(w.t > 12_000);
  w.work(800);
  await assert.rejects(p.tick(), PacerStop);
});

test('long steady run averages at most half of one processor', async () => {
  const w = world(), p = pacerOf(w);
  for (let i = 0; i < 400; i++) { w.work(10); await p.tick(); }
  await p.finish();
  const r = p.report();
  assert.ok(r.avgOneCpu <= 0.5 + 1e-9, `avg ${r.avgOneCpu}`);
  assert.equal(r.pauses, 0);
  assert.equal(r.shortRun, false);
});

test('slice is at most 50 ms of CPU before a rest', async () => {
  const w = world(), p = pacerOf(w);
  for (let i = 0; i < 5; i++) { w.work(10); await p.tick(); }
  assert.equal(p.state.slices, 1);
  assert.ok(w.t >= 100);
});

test('short run is reported separately', async () => {
  const w = world(), p = pacerOf(w);
  w.work(5); await p.tick();
  assert.equal(p.report().shortRun, true);
});
