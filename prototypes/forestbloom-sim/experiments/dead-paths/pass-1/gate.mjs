// Thermal gate (handoff "CPU protection comes first"). Pure: no I/O, so mock streams can test it.
// Modes: cooldown (no compute) -> running -> cooldown ... -> stopped (final, needs a new preflight).
export const T = { stop: 85, pause: 75, cool: 65, coolMs: 30_000, coolMaxMs: 300_000, staleMs: 5_000, maxPauses: 2, restMs: 1_000 };

export function initGate(now) {
  return { mode: 'cooldown', coolSince: null, coolStart: now, pauses: 0, peak: -Infinity, lastTs: null, lastSeen: now, restMs: T.restMs, reason: null };
}

const stop = (g, reason) => { g.mode = 'stopped'; g.reason ??= reason; return g; };
const valid = (s) => Number.isFinite(s?.ts) && Number.isFinite(s?.temp) && s.temp > 0 && s.temp < 130;

// samples: every new row since the last call, [{ ts (ms), temp (°C, hottest of package and cores) }].
export function onSamples(g, samples, now) {
  if (g.mode === 'stopped') return g;
  if (samples.length) g.lastSeen = now;
  for (const s of samples) {
    if (!valid(s)) return stop(g, `malformed sample ${JSON.stringify(s)}`);
    if (g.lastTs !== null && s.ts <= g.lastTs) return stop(g, 'sample time not advancing');
    g.lastTs = s.ts;
    if (s.throttle) return stop(g, 'thermal throttling reported');
  }
  if (!samples.length) return check(g, now);
  const peak = Math.max(...samples.map((s) => s.temp));
  g.peak = Math.max(g.peak, peak);
  // Most restrictive rule first.
  if (peak >= T.stop) return stop(g, `reading ${peak} °C at or above ${T.stop}`);
  if (g.mode === 'running') {
    if (peak >= T.pause) {
      g.pauses++;
      if (g.pauses >= T.maxPauses) return stop(g, `second heat pause at ${peak} °C`);
      g.mode = 'cooldown'; g.coolSince = null; g.coolStart = now; g.restMs *= 2;
    }
    return check(g, now);
  }
  // cooldown: 30 continuous seconds below 65; any reading at 65 or above resets.
  if (peak >= T.cool) g.coolSince = null;
  else g.coolSince ??= Math.min(...samples.map((s) => s.ts));
  if (g.coolSince !== null && g.lastTs - g.coolSince >= T.coolMs) g.mode = 'running';
  return check(g, now);
}

// Staleness and cooldown timeout; call every poll even with no new rows.
export function check(g, now) {
  if (g.mode === 'stopped') return g;
  if (now - g.lastSeen > T.staleMs) return stop(g, 'feed stale');
  if (g.mode === 'cooldown' && now - g.coolStart > T.coolMaxMs) return stop(g, 'no qualifying cooldown within 5 minutes');
  return g;
}

export const canDispatch = (g) => g.mode === 'running';
