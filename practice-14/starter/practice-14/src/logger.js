import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const LOG_LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const HIDDEN_KEYS = ['password', 'authorization', 'cookie', 'connectionstring'];

function hideSecrets(value) {
  if (Array.isArray(value)) {
    const items = [];
    for (let i = 0; i < value.length; i += 1) {
      items.push(hideSecrets(value[i]));
    }
    return items;
  }
  if (value !== null && typeof value === 'object') {
    const safeObj = {};
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (HIDDEN_KEYS.includes(key.toLowerCase())) {
        safeObj[key] = '[REDACTED]';
      } else {
        safeObj[key] = hideSecrets(value[key]);
      }
    }
    return safeObj;
  }
  return value;
}

export function createLogger({
  level = 'info',
  output = process.stdout,
  clock = () => new Date().toISOString(),
} = {}) {
  if (!Object.hasOwn(LOG_LEVELS, level)) {
    throw new Error('Неизвестный уровень логирования: ' + level);
  }
  const minRank = LOG_LEVELS[level];

  function writeRecord(entryLevel, event, fields = {}) {
    if (LOG_LEVELS[entryLevel] < minRank) {
      return;
    }
    const cleanFields = hideSecrets(fields);
    const payload = {
      timestamp: clock(),
      level: entryLevel,
      event,
      ...cleanFields,
    };
    output.write(JSON.stringify(payload) + '\n');
  }

  return {
    debug(event, fields) {
      writeRecord('debug', event, fields);
    },
    info(event, fields) {
      writeRecord('info', event, fields);
    },
    warn(event, fields) {
      writeRecord('warn', event, fields);
    },
    error(event, fields) {
      writeRecord('error', event, fields);
    },
  };
}

export function requestLogger({
  logger,
  createRequestId = () => randomUUID(),
  clock = () => performance.now(),
} = {}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const startTime = clock();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      const durationMs = Number((clock() - startTime).toFixed(2));
      const rawUrl = req.originalUrl ?? req.url ?? '/';
      const path = rawUrl.split('?')[0];
      logger.info('http_request', {
        requestId,
        method: req.method,
        path,
        status: res.statusCode,
        durationMs,
      });
    });

    next();
  };
}
