import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createLogger } from '../../src/logger.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

function createMemoryOutput() {
  const lines = [];
  return {
    lines,
    write(chunk) {
      lines.push(chunk);
    },
  };
}

test('logger пишет одну JSON-запись с обязательными полями', () => {
  const output = createMemoryOutput();
  const logger = createLogger({
    level: 'info',
    output,
    clock: () => '2026-12-09T10:00:00.000Z',
  });

  logger.info('server_started', { port: 5505 });

  assert.equal(output.lines.length, 1);
  assert.equal(output.lines[0].endsWith('\n'), true);
  const record = JSON.parse(output.lines[0]);
  assert.deepEqual(record, {
    timestamp: '2026-12-09T10:00:00.000Z',
    level: 'info',
    event: 'server_started',
    port: 5505,
  });
});

test('logger отбрасывает события ниже настроенного уровня', () => {
  const output = createMemoryOutput();
  const logger = createLogger({
    level: 'warn',
    output,
    clock: () => '2026-12-09T10:00:00.000Z',
  });

  logger.debug('debug_event', { step: 1 });
  logger.info('info_event', { step: 2 });
  logger.warn('warn_event', { step: 3 });
  logger.error('error_event', { step: 4 });

  assert.equal(output.lines.length, 2);
  assert.equal(JSON.parse(output.lines[0]).level, 'warn');
  assert.equal(JSON.parse(output.lines[1]).level, 'error');
});

test('logger скрывает password, authorization, cookie и connectionString', () => {
  const output = createMemoryOutput();
  const logger = createLogger({
    level: 'debug',
    output,
    clock: () => '2026-12-09T10:00:00.000Z',
  });

  logger.info('config_loaded', {
    password: 'secret-password',
    Authorization: 'Bearer token123',
    nested: {
      Cookie: 'session=abc',
      connectionString: 'postgresql://user:pass@localhost/db',
      safe: 'visible',
    },
    items: [{ PASSWORD: 'nested-secret' }],
  });

  const record = JSON.parse(output.lines[0]);
  assert.equal(record.password, '[REDACTED]');
  assert.equal(record.Authorization, '[REDACTED]');
  assert.equal(record.nested.Cookie, '[REDACTED]');
  assert.equal(record.nested.connectionString, '[REDACTED]');
  assert.equal(record.nested.safe, 'visible');
  assert.equal(record.items[0].PASSWORD, '[REDACTED]');
});

test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', async () => {
  const output = createMemoryOutput();
  const logger = createLogger({
    level: 'info',
    output,
    clock: () => '2026-12-09T10:00:00.000Z',
  });
  const app = createApp({ store: createFakeStore(), logger });
  const running = await startServer(app);

  try {
    const answer = await request(running.origin, '/api/tasks?q=secret_query');
    assert.equal(answer.response.status, 200);
    const requestId = answer.response.headers.get('x-request-id');
    assert.ok(requestId);

    assert.equal(output.lines.length, 1);
    const record = JSON.parse(output.lines[0]);
    assert.equal(record.event, 'http_request');
    assert.equal(record.requestId, requestId);
    assert.equal(record.method, 'GET');
    assert.equal(record.path, '/api/tasks');
    assert.equal(record.status, 200);
    assert.equal(typeof record.durationMs, 'number');
    assert.ok(record.durationMs >= 0);
  } finally {
    await running.close();
  }
});
