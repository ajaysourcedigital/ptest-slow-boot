// ADVERSARIAL TEST #2 — slow boot.
// Real apps do heavy init before listening: DB migrations, loading an ML model,
// warming a cache, JIT. This simulates ~90s of blocking init BEFORE the server
// binds. Stresses:
//   - helm --wait (5m timeout): should hold, but readiness probe failureThreshold
//     + initialDelay must tolerate a slow first-Ready.
//   - KEDA cold start: on scale 0->1 after idle, the 90s boot + the interceptor's
//     120s readiness timeout — does the first request survive, or time out?
//   - The "your app is live" message: must NOT print until actually Ready.
const http = require('http');
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_DELAY_MS || 90000); // 90s default

console.log(`Booting… simulating ${BOOT_MS}ms of heavy init before listening`);
const start = Date.now();

// Block-ish: do the "init" then listen. Use a timer so logs still flush.
setTimeout(() => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`ptest-slow-boot OK (booted in ${Date.now() - start}ms)\n`);
  });
  server.listen(PORT, HOST, () => {
    console.log(`Ready after ${Date.now() - start}ms — listening on ${HOST}:${PORT}`);
  });
}, BOOT_MS);
