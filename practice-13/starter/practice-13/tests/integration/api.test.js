import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withApi(options, run) {
  const running = await startServer(createApp(options));
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

function json(value, method = 'POST') {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  };
}

test('health подтверждает БД и не раскрывает Express', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const { response, body } = await request(origin, '/api/health');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { data: { status: 'ok', database: 'connected' } });
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('GET списка применяет четыре фильтра', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const answer = await request(
      origin,
      '/api/tasks?completed=false&priority=high&categoryId=2&q=%D0%BC%D0%BE%D0%B4%D0%B5%D0%BB%D1%8C',
    );
    assert.equal(answer.response.status, 200);
    assert.deepEqual(
      answer.body.data.map((task) => task.id),
      [4],
    );
    assert.equal(answer.body.meta.total, 1);
  });
});

test('GET по id различает неверный, отсутствующий и существующий id', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal((await request(origin, '/api/tasks/0')).response.status, 400);
    assert.equal((await request(origin, '/api/tasks/999')).response.status, 404);
    const found = await request(origin, '/api/tasks/4');
    assert.equal(found.response.status, 200);
    assert.equal(found.body.data.title, 'Подготовить модель задач');
  });
});

test('POST → PATCH → DELETE сохраняет контракт', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const created = await request(
      origin,
      '/api/tasks',
      json({ title: '  Проверить тесты  ', priority: 'high', categoryId: 2 }),
    );
    assert.equal(created.response.status, 201);
    assert.equal(created.body.data.title, 'Проверить тесты');
    assert.equal(created.response.headers.get('location'), `/api/tasks/${created.body.data.id}`);

    const updated = await request(
      origin,
      `/api/tasks/${created.body.data.id}`,
      json({ completed: true }, 'PATCH'),
    );
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.data.completed, true);
    assert.equal(updated.body.data.title, 'Проверить тесты');

    const deleted = await request(origin, `/api/tasks/${created.body.data.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.response.status, 204);
    assert.equal(deleted.body, null);
  });
});

test('debug reset доступен только при явном включении', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal(
      (await request(origin, '/api/debug/reset', { method: 'POST' })).response.status,
      404,
    );
  });
  await withApi({ store: createFakeStore(), enableDebugReset: true }, async (origin) => {
    const answer = await request(origin, '/api/debug/reset', { method: 'POST' });
    assert.equal(answer.response.status, 200);
    assert.deepEqual(answer.body, { data: { reset: true, total: 3 } });
  });
});

test('POST отклоняет неверный media type, пустой и сломанный JSON', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const wrongType = await request(origin, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: '{"title":"Задача","priority":"low","categoryId":1}',
    });
    assert.equal(wrongType.response.status, 415);
    assert.equal(wrongType.body.error.code, 'UNSUPPORTED_MEDIA_TYPE');

    const emptyBody = await request(origin, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '',
    });
    assert.equal(emptyBody.response.status, 400);
    assert.equal(emptyBody.body.error.code, 'INVALID_JSON');

    const brokenJson = await request(origin, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"title":',
    });
    assert.equal(brokenJson.response.status, 400);
    assert.equal(brokenJson.body.error.code, 'INVALID_JSON');
  });
});

test('валидация отклоняет неизвестное поле и несуществующую категорию без изменения данных', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const before = await request(origin, '/api/tasks');
    const badPost = await request(
      origin,
      '/api/tasks',
      json({ title: 'Тест', priority: 'low', categoryId: 999, extra: true }),
    );
    assert.equal(badPost.response.status, 400);
    assert.equal(badPost.body.error.code, 'VALIDATION_ERROR');
    assert.ok(badPost.body.error.details.categoryId);
    assert.ok(badPost.body.error.details.extra);

    const after = await request(origin, '/api/tasks');
    assert.deepEqual(after.body.data, before.body.data);
  });
});

test('405 содержит Allow, а OPTIONS возвращает CORS-заголовки', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const notAllowed = await request(origin, '/api/tasks', { method: 'DELETE' });
    assert.equal(notAllowed.response.status, 405);
    assert.equal(notAllowed.body.error.code, 'METHOD_NOT_ALLOWED');
    assert.match(notAllowed.response.headers.get('allow') ?? '', /GET/);
    assert.match(notAllowed.response.headers.get('allow') ?? '', /POST/);

    const options = await request(origin, '/api/tasks', { method: 'OPTIONS' });
    assert.equal(options.response.status, 204);
    assert.equal(options.response.headers.get('access-control-allow-origin'), '*');
    assert.match(options.response.headers.get('access-control-allow-methods') ?? '', /PATCH/);
  });
});

test('SQLSTATE внешнего ключа и соединения переводятся в безопасные ошибки API', async () => {
  const fkStore = createFakeStore();
  fkStore.createTask = async () => {
    const error = new Error('insert or update on table tasks violates foreign key constraint');
    error.code = '23503';
    throw error;
  };
  await withApi({ store: fkStore }, async (origin) => {
    const answer = await request(
      origin,
      '/api/tasks',
      json({ title: 'Задача', priority: 'medium', categoryId: 1 }),
    );
    assert.equal(answer.response.status, 400);
    assert.equal(answer.body.error.code, 'VALIDATION_ERROR');
    assert.doesNotMatch(JSON.stringify(answer.body), /23503|constraint/i);
  });

  const downStore = createFakeStore();
  downStore.listTasks = async () => {
    const error = new Error('connection refused to secret-host:5432');
    error.code = '08006';
    throw error;
  };
  await withApi({ store: downStore }, async (origin) => {
    const answer = await request(origin, '/api/tasks');
    assert.equal(answer.response.status, 503);
    assert.equal(answer.body.error.code, 'DATABASE_UNAVAILABLE');
    assert.doesNotMatch(JSON.stringify(answer.body), /08006|secret-host/i);
  });
});

test('гонка удаления между requireTask и PATCH возвращает 404', async () => {
  const store = createFakeStore();
  store.updateTask = async () => null;

  await withApi({ store }, async (origin) => {
    const answer = await request(origin, '/api/tasks/4', json({ completed: true }, 'PATCH'));
    assert.equal(answer.response.status, 404);
    assert.equal(answer.body.error.code, 'TASK_NOT_FOUND');
    assert.equal(answer.body.error.details.id, 4);
  });
});

test('вариант 4: PATCH с completed: false сохраняет сброс статуса и не теряет поле', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const before = await request(origin, '/api/tasks/1');
    assert.equal(before.response.status, 200);
    assert.equal(before.body.data.completed, true);

    const patched = await request(origin, '/api/tasks/1', json({ completed: false }, 'PATCH'));
    assert.equal(patched.response.status, 200);
    assert.equal(patched.body.data.completed, false);
    assert.equal(patched.body.data.title, before.body.data.title);
    assert.equal(patched.body.data.priority, before.body.data.priority);
    assert.equal(patched.body.data.categoryId, before.body.data.categoryId);

    const after = await request(origin, '/api/tasks/1');
    assert.equal(after.response.status, 200);
    assert.equal(after.body.data.completed, false);
  });
});
