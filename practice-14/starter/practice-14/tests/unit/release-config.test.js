import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

const baseEnv = { DATABASE_URL: 'postgresql://tip_app@127.0.0.1:5432/tip_tasks_test' };

test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  const config = readConfig({ ...baseEnv, API_HOST: '0.0.0.0' });
  assert.equal(config.host, '0.0.0.0');

  assert.throws(() => readConfig({ ...baseEnv, API_HOST: '' }), /API_HOST/);
  assert.throws(() => readConfig({ ...baseEnv, API_HOST: '   ' }), /API_HOST/);
  assert.throws(() => readConfig({ ...baseEnv, API_HOST: '127.0.0.1 80' }), /API_HOST/);
  assert.throws(() => readConfig({ ...baseEnv, API_HOST: 'a'.repeat(256) }), /API_HOST/);
});

test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const config = readConfig(baseEnv);
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.environment, 'development');
  assert.equal(config.logLevel, 'info');
  assert.equal(config.releaseVersion, '0.0.0-local');

  const custom = readConfig({
    ...baseEnv,
    NODE_ENV: 'production',
    LOG_LEVEL: 'warn',
    RELEASE_VERSION: '1.0.0',
  });
  assert.equal(custom.environment, 'production');
  assert.equal(custom.logLevel, 'warn');
  assert.equal(custom.releaseVersion, '1.0.0');
});

test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  assert.throws(() => readConfig({ ...baseEnv, NODE_ENV: 'staging' }), /NODE_ENV/);
  assert.throws(() => readConfig({ ...baseEnv, LOG_LEVEL: 'verbose' }), /LOG_LEVEL/);
  assert.throws(() => readConfig({ ...baseEnv, RELEASE_VERSION: '1.0 0' }), /RELEASE_VERSION/);
  assert.throws(() => readConfig({ ...baseEnv, RELEASE_VERSION: '' }), /RELEASE_VERSION/);
});

test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.throws(
    () =>
      readConfig({
        ...baseEnv,
        NODE_ENV: 'production',
        ENABLE_DEBUG_RESET: 'true',
      }),
    /ENABLE_DEBUG_RESET/,
  );
});
