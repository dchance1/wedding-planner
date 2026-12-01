import 'dotenv/config';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import app from '../app.js';
import { prisma } from '../../lib/prisma.js';

async function runSmokeTest() {
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Test Liveness
    const liveRes = await fetch(`${baseUrl}/health/live`);
    assert.equal(liveRes.status, 200, 'Expected 200 from /health/live');
    assert.equal(liveRes.headers.get('cache-control'), 'no-store');

    // 2. Test Readiness (DB connection)
    const readyRes = await fetch(`${baseUrl}/health`);
    assert.equal(readyRes.status, 200, 'Expected 200 from /health');
    const body = await readyRes.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');

    console.log('✅ Smoke test passed!');
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runSmokeTest().catch((err) => {
  console.error('❌ Smoke test failed:', err);
  process.exit(1);
});
