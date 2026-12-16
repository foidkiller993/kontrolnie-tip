import { ApiError } from "./api-client.js";

const VALID_PRIORITIES = ["low", "medium", "high"];
const ALLOWED_FILTERS = ["completed", "priority", "categoryId", "q"];

export function isValidTask(item) {
  if (!item || typeof item !== "object") return false;
  if (!Number.isSafeInteger(item.id) || item.id <= 0) return false;
  if (typeof item.title !== "string") return false;
  const cleanTitle = item.title.trim();
  if (cleanTitle.length < 1 || cleanTitle.length > 100) return false;
  if (typeof item.completed !== "boolean") return false;
  if (!VALID_PRIORITIES.includes(item.priority)) return false;
  if (!Number.isSafeInteger(item.categoryId) || item.categoryId <= 0) return false;
  return true;
}

export function isValidCategory(item) {
  if (!item || typeof item !== "object") return false;
  if (!Number.isSafeInteger(item.id) || item.id <= 0) return false;
  if (typeof item.name !== "string" || item.name.trim().length === 0) return false;
  return true;
}

function checkFilters(filters) {
  if (filters === undefined) return {};
  if (!filters || typeof filters !== "object" || Array.isArray(filters)) {
    throw new TypeError("Фильтры должны быть объектом");
  }
  const query = {};
  const keys = Object.keys(filters);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const val = filters[key];
    if (!ALLOWED_FILTERS.includes(key)) {
      throw new TypeError("Неизвестный фильтр: " + key);
    }
    if (key === "completed") {
      if (typeof val !== "boolean") throw new TypeError("completed должен быть boolean");
      query.completed = val;
    } else if (key === "priority") {
      if (!VALID_PRIORITIES.includes(val)) throw new TypeError("Некорректный priority");
      query.priority = val;
    } else if (key === "categoryId") {
      if (!Number.isSafeInteger(val) || val <= 0) {
        throw new TypeError("categoryId должен быть положительным целым числом");
      }
      query.categoryId = val;
    } else if (key === "q") {
      if (typeof val !== "string" || val.trim().length > 100) {
        throw new TypeError("q должен быть строкой длиной до 100 символов");
      }
      query.q = val.trim();
    }
  }
  return query;
}

export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") {
    throw new TypeError("Требуется клиент с методом requestJson");
  }

  return {
    async getTasks(filters = {}, { signal } = {}) {
      const query = checkFilters(filters);
      const body = await client.requestJson("/tasks", { method: "GET", query: query, signal: signal });

      if (!body || !Array.isArray(body.data) || !body.meta || typeof body.meta.total !== "number") {
        throw new ApiError("invalid-response", "Неверная структура списка задач");
      }

      const usedIds = new Set();
      for (let i = 0; i < body.data.length; i++) {
        const task = body.data[i];
        if (!isValidTask(task)) {
          throw new ApiError("invalid-response", "Некорректная структура задачи");
        }
        if (usedIds.has(task.id)) {
          throw new ApiError("invalid-response", "Повторяющийся ID задачи");
        }
        usedIds.add(task.id);
      }

      return { tasks: body.data, meta: body.meta };
    },

    async getTaskById(id, { signal } = {}) {
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw new TypeError("Некорректный ID задачи");
      }
      const body = await client.requestJson("/tasks/" + id, { method: "GET", signal: signal });
      if (!body || !isValidTask(body.data)) {
        throw new ApiError("invalid-response", "Неверная структура задачи");
      }
      return body.data;
    },

    async getCategories({ signal } = {}) {
      const body = await client.requestJson("/categories", { method: "GET", signal: signal });
      if (!body || !Array.isArray(body.data)) {
        throw new ApiError("invalid-response", "Неверная структура списка категорий");
      }

      const usedIds = new Set();
      for (let i = 0; i < body.data.length; i++) {
        const cat = body.data[i];
        if (!isValidCategory(cat)) {
          throw new ApiError("invalid-response", "Некорректная структура категории");
        }
        if (usedIds.has(cat.id)) {
          throw new ApiError("invalid-response", "Повторяющийся ID категории");
        }
        usedIds.add(cat.id);
      }
      return body.data;
    },

    async createTask(draft, { signal } = {}) {
      if (!draft || typeof draft !== "object") {
        throw new TypeError("Черновик задачи должен быть объектом");
      }
      const body = await client.requestJson("/tasks", { method: "POST", body: draft, signal: signal });
      if (!body || !isValidTask(body.data)) {
        throw new ApiError("invalid-response", "Неверная структура созданной задачи");
      }
      return body.data;
    },

    async updateTask(id, changes, { signal } = {}) {
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw new TypeError("Некорректный ID задачи");
      }
      if (!changes || typeof changes !== "object") {
        throw new TypeError("Изменения должны быть объектом");
      }
      const body = await client.requestJson("/tasks/" + id, {
        method: "PATCH",
        body: changes,
        signal: signal,
      });
      if (!body || !isValidTask(body.data)) {
        throw new ApiError("invalid-response", "Неверная структура обновлённой задачи");
      }
      return body.data;
    },

    async setTaskCompleted(id, completed, { signal } = {}) {
      return this.updateTask(id, { completed: completed }, { signal: signal });
    },

    async deleteTask(id, { signal } = {}) {
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw new TypeError("Некорректный ID задачи");
      }
      const res = await client.requestJson("/tasks/" + id, { method: "DELETE", signal: signal });
      if (res !== null) {
        throw new ApiError("invalid-response", "Ожидался пустой ответ при удалении");
      }
      return null;
    },

    async resetDemoData({ signal } = {}) {
      const body = await client.requestJson("/debug/reset", { method: "POST", signal: signal });
      return body && body.data ? body.data : body;
    },

    async loadInitialData(filters = {}, { signal } = {}) {
      const [tasksRes, categories] = await Promise.all([
        this.getTasks(filters, { signal: signal }),
        this.getCategories({ signal: signal }),
      ]);
      return {
        tasks: tasksRes.tasks,
        categories: categories,
        meta: tasksRes.meta,
      };
    },
  };
}
