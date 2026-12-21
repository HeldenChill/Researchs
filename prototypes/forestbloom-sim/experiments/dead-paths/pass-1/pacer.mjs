// CPU budget limiter (handoff "CPU protection comes first", controls brief section 1). Revision 3.
// Target 50% of one logical processor. Call `await pacer.tick()` inside work loops and `await pacer.finish()` before exit.
// Clocks are injectable; tests use synthetic time only. Counts this process only: measured work must not spawn children.
//
// Last-second CPU: base = newest sample at or before (now - 1 s). CPU since base covers the last second and possibly
// more, so it is an UPPER BOUND, never divided by a longer interval (rev 2 bug: diluted a 720 ms burst to 567).
// Before one full second has passed, CPU since start is used (a lower bound of the true last second, still caught if >= limit).
const realCpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const realNow = () => performance.now();
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class PacerStop extends Error {}

export function makePacer({ cpu = realCpu, now = realNow, sleep = realSleep, sliceMs = 50, limitMs = 700, maxAccountingRetries = 30 } = {}) {
  const t0 = now(), c0 = cpu();
  const samples = [{ t: t0, c: c0 }];
  let sliceStart = c0;
  const st = { sliceMs, peak1s: 0, peakPartial: 0, peakSpanMs: 0, pauses: 0, overruns: 0, slices: 0, accountingFailures: 0, log: [] };

  async function read() {
    for (let i = 0; i <= maxAccountingRetries; i++) {
      let c; try { c = cpu(); } catch { c = NaN; }
      if (Number.isFinite(c)) return c;
      st.accountingFailures++;
      await sleep(1000); // accounting missing: work stays paused
    }
    throw new PacerStop('CPU accounting unavailable');
  }

  function sample(t, c) {
    samples.push({ t, c });
    while (samples.length > 2 && samples[1].t <= t - 1000) samples.shift(); // keep one sample at or before t - 1 s
  }

  function lastSecond(t, c) {
    const base = samples.findLast((s) => s.t <= t - 1000);
    if (!base) return { cpu: c - c0, full: false, span: t - t0 };
    return { cpu: c - base.c, full: true, span: t - base.t };
  }

  // Overrun check before more work is dispatched. Second overrun in the same run stops it; the count never decays.
  async function check(t, c) {
    const ls = lastSecond(t, c);
    if (ls.full) { if (ls.cpu > st.peak1s) { st.peak1s = ls.cpu; st.peakSpanMs = ls.span; } }
    else st.peakPartial = Math.max(st.peakPartial, ls.cpu);
    if (ls.cpu < limitMs) return false;
    st.overruns++;
    st.log.push({ atMs: Math.round(t - t0), cpuMs: Math.round(ls.cpu), full: ls.full, spanMs: Math.round(ls.span) });
    if (st.overruns >= 2) throw new PacerStop(`second overrun: ${ls.cpu.toFixed(0)} ms CPU in the last second (upper bound)`);
    st.pauses++;
    st.sliceMs /= 2;
    await sleep(2000);
    sample(now(), await read());
    return true;
  }

  async function rest(c, minMs) {
    await sleep(Math.max(minMs, 2 * (c - c0) - (now() - t0)));
    const c2 = await read();
    sample(now(), c2); // sample after every sleep
    return c2;
  }

  async function tick() {
    const c = await read();
    if (c - sliceStart < st.sliceMs) return;
    st.slices++;
    const t = now();
    sample(t, c);
    const paused = await check(t, c);
    sliceStart = await rest(c, paused ? 0 : c - sliceStart);
  }

  // Final partial slice: sample, check, then rest so the whole run ends at or under the budget.
  async function finish() {
    const c = await read(), t = now();
    sample(t, c);
    await check(t, c);
    await rest(await read(), 0);
  }

  function report() {
    const wall = now() - t0, used = cpu() - c0;
    return { wallMs: Math.round(wall), cpuMs: Math.round(used), avgOneCpu: +(used / Math.max(wall, 1)).toFixed(3),
      shortRun: wall < 1000, peak1sMsUpperBound: Math.round(st.peak1s), peakSpanMs: Math.round(st.peakSpanMs), peakFirstPartialSecondMs: Math.round(st.peakPartial),
      pauses: st.pauses, overruns: st.overruns, overrunLog: st.log, slices: st.slices, finalSliceMs: st.sliceMs, accountingFailures: st.accountingFailures };
  }
  return { tick, finish, report, state: st };
}
