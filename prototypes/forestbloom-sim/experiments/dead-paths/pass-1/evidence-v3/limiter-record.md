# Limiter record (controls brief section 1)

Synthetic clocks only; no CPU stress. Both runs are **short runs** (< 1 s wall), so no full-second peak applies.

| Run | Command | Result | Wall | Note |
|---|---|---|---|---|
| Before fix | `PACER=./pacer-v2.mjs node --test --test-reporter=tap pacer.test.mjs` | 7 pass, **6 fail** ([TAP](limiter-tests-before-fix.tap)) | 164 ms | report 2 limiter |
| After fix | `node --test --test-reporter=tap pacer.test.mjs` | **13 pass, 0 fail** ([TAP](limiter-tests-after-fix.tap)) | 94 ms | `pacer.mjs` rev 3 |

Failures before the fix: Codex 720 ms regression (reported 567, no pause), exact 700 ms, first partial second, finish catching a burst, second overrun after 10 s (old count decayed), irregular sampling (partly an API difference: the old report has no span field).

CPU time of these test processes was not captured reliably: `node --test` runs each file in a child process, and PowerShell's `TotalProcessorTime` for the parent read 0 and 109 ms. Both runs lasted well under 1 s.

Fixes: last-second CPU is the CPU since the newest sample at or before now − 1 s, an upper bound that is not divided by a longer span; a sample is taken after every sleep; the first partial second is checked against CPU since start; `finish()` checks before its final rest; the overrun count never decays, so a second overrun anywhere in a run stops it; measured runs spawn no child processes.
