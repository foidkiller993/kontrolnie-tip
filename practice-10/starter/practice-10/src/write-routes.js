import { ApiError } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';

export function registerWriteRoutes(router, store) {
  function getCategoryIdSet() {
    const list = store.listCategories();
    const ids = new Set();
    for (let i = 0; i < list.length; i++) {
      ids.add(list[i].id);
    }
    return ids;
  }

  router.post('/tasks', ...jsonBody, (req, res) => {
    const cleanData = validateTaskInput(req.body, {
      categoryIds: getCategoryIdSet(),
    });
    const created = store.createTask(cleanData);
    res.set('Location', '/api/tasks/' + created.id);
    res.status(201).json({ data: created });
  });

  router.patch('/tasks/:id', requireTask(store), ...jsonBody, (req, res) => {
    const patchData = validateTaskInput(req.body, {
      partial: true,
      categoryIds: getCategoryIdSet(),
    });
    const updated = store.updateTask(req.task.id, patchData);
    if (!updated) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id: req.task.id });
    }
    res.json({ data: updated });
  });

  router.delete('/tasks/:id', requireTask(store), (req, res) => {
    const ok = store.deleteTask(req.task.id);
    if (!ok) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id: req.task.id });
    }
    res.status(204).end();
  });
}
