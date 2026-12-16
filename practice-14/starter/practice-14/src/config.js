const ENVIRONMENTS = new Set(['development', 'test', 'production']);
const LOG_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
const RELEASE_VERSION_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

function parseHost(raw) {
  if (raw === undefined) {
    return '127.0.0.1';
  }
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 255 || /\s/.test(raw)) {
    throw new Error('API_HOST должен быть непустой строкой без пробелов длиной до 255 символов.');
  }
  return raw;
}

function parsePort(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

function parseEnum(raw, fallback, allowed, name) {
  const value = raw === undefined ? fallback : raw;
  if (!allowed.has(value)) {
    throw new Error(`${name} должен быть одним из: ${[...allowed].join(', ')}.`);
  }
  return value;
}

function parseReleaseVersion(raw) {
  const value = raw === undefined ? '0.0.0-local' : raw;
  if (typeof value !== 'string' || !RELEASE_VERSION_PATTERN.test(value)) {
    throw new Error(
      'RELEASE_VERSION должен содержать от 1 до 64 символов: латиница, цифры, ., _ или -.',
    );
  }
  return value;
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }

  const host = parseHost(env.API_HOST);
  const port = parsePort(env.API_PORT ?? '5505');
  const enableDebugReset = parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET');
  const environment = parseEnum(env.NODE_ENV, 'development', ENVIRONMENTS, 'NODE_ENV');
  const logLevel = parseEnum(env.LOG_LEVEL, 'info', LOG_LEVELS, 'LOG_LEVEL');
  const releaseVersion = parseReleaseVersion(env.RELEASE_VERSION);

  if (environment === 'production' && enableDebugReset) {
    throw new Error('ENABLE_DEBUG_RESET=true запрещён в режиме production.');
  }

  return {
    host,
    port,
    connectionString,
    enableDebugReset,
    environment,
    logLevel,
    releaseVersion,
  };
}
