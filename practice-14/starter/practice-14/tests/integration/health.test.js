import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createShutdown } from '../../src/lifecycle.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  const brokenStore = {
    async ping() {
      throw new Error('База данных не должна вызываться в liveness');
    },
  };
  const running = await startServer(createApp({ store: brokenStore, releaseVersion: '1.0.0' }));
  try {
    const { response, body } = await request(running.origin, '/health/live');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ok' });
  } finally {
    await running.close();
  }
});

test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  const running = await startServer(
    createApp({ store: createFakeStore(), releaseVersion: '1.0.0' }),
  );
  try {
    const { response, body } = await request(running.origin, '/health/ready');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
  } finally {
    await running.close();
  }
});

test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  const downStore = createFakeStore();
  downStore.ping = async () => {
    const error = new Error('password authentication failed for user tip_app at 10.0.0.5:5432');
    error.code = '28P01';
    throw error;
  };

  const running = await startServer(createApp({ store: downStore, releaseVersion: '1.0.0' }));
  try {
    const { response, body } = await request(running.origin, '/health/ready');
    assert.equal(response.status, 503);
    assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
    assert.doesNotMatch(JSON.stringify(body), /28P01|password|tip_app|10\.0\.0\.5/i);
  } finally {
    await running.close();
  }
});

test('вариант 4: GET /health/ready переходит в 503 с начала shutdown до закрытия HTTP-сервера', async () => {
  let shuttingDown = false;
  let releaseClose;
  const fakeServer = {
    close(callback) {
      releaseClose = callback;
    },
  };
  const fakePool = {
    async end() {},
  };

  const running = await startServer(
    createApp({
      store: createFakeStore(),
      releaseVersion: '1.0.0',
      isShuttingDown: () => shuttingDown,
    }),
  );

  try {
    const before = await request(running.origin, '/health/ready');
    assert.equal(before.response.status, 200);
    assert.deepEqual(before.body, { status: 'ready', version: '1.0.0' });

    const shutdown = createShutdown({
      server: fakeServer,
      pool: fakePool,
      timeoutMs: 2000,
      onStart: () => {
        shuttingDown = true;
      },
    });

    const shutdownPromise = shutdown('SIGTERM');

    const duringShutdown = await request(running.origin, '/health/ready');
    assert.equal(duringShutdown.response.status, 503);
    assert.deepEqual(duringShutdown.body, { status: 'not_ready', version: '1.0.0' });

    const liveDuringShutdown = await request(running.origin, '/health/live');
    assert.equal(liveDuringShutdown.response.status, 200);
    assert.deepEqual(liveDuringShutdown.body, { status: 'ok' });

    releaseClose();
    await shutdownPromise;
  } finally {
    await running.close();
  }
});
