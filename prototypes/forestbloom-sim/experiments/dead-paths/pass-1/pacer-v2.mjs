// CPU budget pacer (handoff "CPU protection comes first"): target 50% of one logical processor.
// Call `await pacer.tick()` often inside work loops. Clocks are injectable so tests use synthetic time.
const realCpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; }; // ms, this process, all threads
const realNow = () => performance.now(); // monotonic
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class PacerStop extends Error {}

export function makePacer({ cpu = realCpu, now = realNow, sleep = realSleep, sliceMs = 50, limitMs = 700, maxAccountingRetries = 30 } = {}) {
  const t0 = now(), c0 = cpu();
  let sliceStart = c0, overruns = 0, lastOverrunAt = -Infinity;
  const window = [{ t: t0, c: c0 }];
  const st = { sliceMs, peak1s: 0, pauses: 0, slices: 0, accountingFailures: 0, shortRun: true };

  const read = async () => {
    for (let i = 0; i <= maxAccountingRetries; i++) {
      let c; try { c = cpu(); } catch { c = NaN; }
      if (Number.isFinite(c)) return c;
      st.accountingFailures++;
      await sleep(1000); // accounting failed: pause until it works
    }
    throw new PacerStop('CPU accounting unavailable');
  };

  async function tick() {
    let c = await read();
    if (c - sliceStart < st.sliceMs) return;
    // Slice done. First check the last second (before resting, so the rest cannot hide a burst).
    st.slices++;
    const spent = c - sliceStart;
    const t = now();
    window.push({ t, c });
    while (window.length > 1 && window[1].t <= t - 1000) window.shift(); // window[0] = newest sample at least 1 s old
    let paused = false;
    if (t - t0 >= 1000) {
      st.shortRun = false;
      const base = window[0];
      const per1s = ((c - base.c) / Math.max(t - base.t, 1000)) * 1000;
      st.peak1s = Math.max(st.peak1s, per1s);
      if (per1s >= limitMs) {
        overruns = t - lastOverrunAt < 10_000 ? overruns + 1 : 1; // "repeats" = within 10 s of the last
        lastOverrunAt = t;
        if (overruns >= 2) throw new PacerStop(`repeated overrun: ${per1s.toFixed(0)} ms CPU in 1 s`);
        st.pauses++;
        st.sliceMs /= 2;
        await sleep(2000);
        paused = true;
      }
    }
    // Rest at least as long as the slice, and until wall covers twice total CPU.
    const wall = now() - t0;
    await sleep(Math.max(paused ? 0 : spent, 2 * (c - c0) - wall));
    c = await read();
    if (paused) { window.length = 0; window.push({ t: now(), c }); }
    sliceStart = c;
  }

  // Final rest so the whole run ends at or under the 50% budget.
  async function finish() { await sleep(Math.max(0, 2 * (cpu() - c0) - (now() - t0))); }

  function report() {
    const wall = now() - t0, used = cpu() - c0;
    return { wallMs: Math.round(wall), cpuMs: Math.round(used), avgOneCpu: +(used / Math.max(wall, 1)).toFixed(3),
      peak1sMs: Math.round(st.peak1s), pauses: st.pauses, slices: st.slices, finalSliceMs: st.sliceMs,
      accountingFailures: st.accountingFailures, shortRun: st.shortRun };
  }
  return { tick, finish, report, state: st };
}
