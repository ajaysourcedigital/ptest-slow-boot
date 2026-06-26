# ptest-slow-boot

**Adversarial container test #2 — slow startup (~90s before listening).**

Simulates heavy init (migrations / model load) by waiting 90s before the server binds.
Tune via `BOOT_DELAY_MS` env (default 90000).

## What it tests
- `helm --wait` (5m timeout) — should hold for a 90s boot.
- Readiness probe `initialDelaySeconds` / `failureThreshold` — must tolerate a slow first-Ready.
- KEDA cold start: scale 0→1 after idle then 90s boot vs the interceptor's 120s readiness timeout.
- The "your app is live" message must only print once genuinely Ready.

## Expected outcome
- Build: ✅ succeeds
- Deploy: ⚠️ likely SUCCEEDS if probes/timeouts are generous; FAILS (timeout / crash-loop)
  if `initialDelaySeconds`(10) + `failureThreshold`(3) × `periodSeconds`(10) ≈ 40s < 90s boot.
  → **This is the case that exposes a too-tight readiness probe.**

## Deploy settings
- Runtime: nodejs · start: `node server.js` · Port: 8080
