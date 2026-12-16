import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

function createMemoryLogger() {
  const events = [];
  return {
    events,
    info(event, fields) {
      events.push({ level: 'info', event, ...fields });
    },
    error(event, fields) {
      events.push({ level: 'error', event, ...fields });
    },
  };
}

test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const order = [];
  const logger = createMemoryLogger();
  const server = {
    close(callback) {
      order.push('server.close');
      callback();
    },
  };
  const pool = {
    async end() {
      order.push('pool.end');
    },
  };

  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 1000 });
  await shutdown('SIGTERM');

  assert.deepEqual(order, ['server.close', 'pool.end']);
  assert.ok(logger.events.some((entry) => entry.event === 'shutdown_completed'));
});

test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let serverCloseCount = 0;
  let poolEndCount = 0;
  const logger = createMemoryLogger();

  const server = {
    close(callback) {
      serverCloseCount += 1;
      setTimeout(callback, 10);
    },
  };
  const pool = {
    async end() {
      poolEndCount += 1;
    },
  };

  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 1000 });
  const first = shutdown('SIGINT');
  const second = shutdown('SIGTERM');

  assert.equal(first, second);
  await Promise.all([first, second]);
  assert.equal(serverCloseCount, 1);
  assert.equal(poolEndCount, 1);
});

test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  const logger = createMemoryLogger();
  const server = {
    close() {
      // Имитация зависшего закрытия сервера без вызова callback
    },
  };
  const pool = {
    async end() {},
  };

  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 30 });

  await assert.rejects(() => shutdown('SIGTERM'), /таймаут/i);
  assert.ok(logger.events.some((entry) => entry.event === 'shutdown_timeout'));
});
