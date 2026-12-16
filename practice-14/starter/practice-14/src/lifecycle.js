function closeServer(server) {
  if (!server) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

export function createShutdown({ server, pool, logger, timeoutMs = 10000, onStart } = {}) {
  let pendingShutdown = null;

  return function shutdown(signal = 'SIGTERM') {
    if (pendingShutdown) {
      return pendingShutdown;
    }

    if (typeof onStart === 'function') {
      onStart(signal);
    }

    logger?.info('shutdown_started', { signal });

    let timerId;
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        const error = new Error(`Завершение работы превысило таймаут ${timeoutMs} мс.`);
        logger?.error('shutdown_timeout', { signal, timeoutMs });
        reject(error);
      }, timeoutMs);
    });

    const closePromise = (async () => {
      await closeServer(server);
      if (pool) {
        await pool.end();
      }
      logger?.info('shutdown_completed', { signal });
    })();

    pendingShutdown = Promise.race([closePromise, timeoutPromise]).finally(() => {
      clearTimeout(timerId);
    });

    return pendingShutdown;
  };
}
