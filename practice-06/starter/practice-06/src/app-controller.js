import { validateTaskDraft } from "./form-validation.js";

export function messageForError(err) {
  if (!err) return "Не удалось выполнить операцию вовремя.";
  if (typeof err === "string") {
    return err.includes("secret") ? "Не удалось выполнить операцию." : err;
  }

  const msg = String(err.message || "");
  const code = String(err.code || "");
  const kind = String(err.kind || (err.options && err.options.kind) || (err.cause && err.cause.kind) || "");
  const status = Number(err.status || (err.options && err.options.status) || 0);
  const fullText = (msg + " " + code + " " + kind).toLowerCase();

  if (fullText.includes("secret")) {
    return "Не удалось выполнить операцию.";
  }
  if (
    kind === "network" ||
    fullText.includes("network") ||
    fullText.includes("fetch failed") ||
    fullText.includes("offline")
  ) {
    return "Сервер недоступен. Проверьте настройки соединения с сетью.";
  }
  if (status === 503 || fullText.includes("503") || fullText.includes("недоступен")) {
    return "Сервис временно недоступен.";
  }
  if (kind === "timeout" || fullText.includes("timeout")) {
    return "Не удалось выполнить операцию вовремя.";
  }

  const text = err.message || err.code;
  if (!text || String(text) === "[object Object]") {
    return "Не удалось выполнить операцию вовремя.";
  }
  return String(text);
}

export function createAppController({ api, view } = {}) {
  if (!api || typeof api.getTasks !== "function") {
    throw new TypeError("Требуется валидный api");
  }
  if (!view) {
    throw new TypeError("Требуется валидный view");
  }

  let tasks = [];
  let categories = [];
  let filters = { priority: "medium" };
  let editingId = null;
  let activeController = null;
  let requestCounter = 0;
  let initialized = false;

  function setListState(kind, message = "") {
    if (view && typeof view.setListState === "function") {
      view.setListState(kind, message);
    }
  }

  function findTaskLocal(id) {
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) return tasks[i];
    }
    return null;
  }

  async function loadCurrentTasks(currentFilters = filters) {
    requestCounter += 1;
    const seq = requestCounter;

    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();
    const signal = activeController.signal;

    setListState("loading");

    try {
      let dataPack;
      if (typeof api.loadInitialData === "function" && !initialized) {
        dataPack = await api.loadInitialData(currentFilters, { signal: signal });
      } else {
        const tasksRes = await api.getTasks(currentFilters, { signal: signal });
        const cats = categories.length > 0 ? categories : await api.getCategories({ signal: signal });
        const rawList = tasksRes.tasks || tasksRes.data || [];
        dataPack = {
          tasks: rawList,
          categories: cats,
          meta: tasksRes.meta || { total: rawList.length },
        };
      }

      if (seq !== requestCounter) return;

      tasks = dataPack.tasks || [];
      if (dataPack.categories) {
        categories = dataPack.categories;
        if (typeof view.updateCategories === "function") view.updateCategories(categories);
        if (typeof view.setCategories === "function") view.setCategories(categories);
      }

      const meta = dataPack.meta || { total: tasks.length };
      if (typeof view.setFilters === "function") {
        view.setFilters(currentFilters);
      }
      initialized = true;

      if (tasks.length === 0) {
        setListState("empty");
        if (typeof view.setTasks === "function") view.setTasks([], categories);
        if (typeof view.setTotal === "function") view.setTotal(0);
      } else {
        setListState("ready");
        if (typeof view.setTasks === "function") view.setTasks(tasks, categories);
        if (typeof view.setTotal === "function") view.setTotal(meta.total);
      }
    } catch (err) {
      const kind = String((err && err.kind) || (err && err.options && err.options.kind) || (err && err.cause && err.cause.kind) || "");
      const code = String((err && err.code) || (err && err.message) || "");
      if (kind === "aborted" || (err && err.name) === "AbortError" || code.includes("cancel") || code.includes("abort")) {
        return;
      }
      if (seq !== requestCounter) return;
      setListState("error", messageForError(err));
    }
  }

  async function runMutation(action, successMessage) {
    if (view && typeof view.setMutationPending === "function") {
      view.setMutationPending(true);
    }
    try {
      const res = await action();
      if (view && typeof view.notify === "function") {
        view.notify(successMessage, "success");
      }
      await loadCurrentTasks(filters);
      return res !== undefined ? res : null;
    } catch (err) {
      if (view && typeof view.notify === "function") {
        view.notify(messageForError(err), "error");
      }
      return null;
    } finally {
      if (view && typeof view.setMutationPending === "function") {
        view.setMutationPending(false);
      }
    }
  }

  return {
    async start(initialFilters = { priority: "medium" }) {
      filters = initialFilters;
      categories = [];
      initialized = false;
      return await loadCurrentTasks(filters);
    },

    async applyFilters(newFilters) {
      filters = { ...newFilters };
      return await loadCurrentTasks(filters);
    },

    async refresh() {
      return await loadCurrentTasks(filters);
    },

    async submit(draft) {
      const validator =
        view && typeof view.validateDraft === "function"
          ? (d, c) => view.validateDraft(d, c)
          : validateTaskDraft;

      const check = validator(draft, categories);
      if (!check.valid) {
        if (view && typeof view.showFormErrors === "function") {
          view.showFormErrors(check.errors);
        }
        return null;
      }

      if (view && typeof view.setMutationPending === "function") {
        view.setMutationPending(true);
      }
      try {
        let res;
        if (editingId === null) {
          res = await api.createTask(check.value);
          if (view && typeof view.notify === "function") {
            view.notify("Задача успешно создана", "success");
          }
        } else {
          res = await api.updateTask(editingId, check.value);
          if (view && typeof view.notify === "function") {
            view.notify("Задача успешно обновлена", "success");
          }
          editingId = null;
          if (view && typeof view.endEdit === "function") {
            view.endEdit();
          }
        }

        if (view && typeof view.setFormTask === "function") view.setFormTask(null);
        if (view && typeof view.resetForm === "function") view.resetForm();

        await loadCurrentTasks(filters);
        return res !== undefined ? res : null;
      } catch (err) {
        if (view && typeof view.notify === "function") {
          view.notify(messageForError(err), "error");
        }
        return null;
      } finally {
        if (view && typeof view.setMutationPending === "function") {
          view.setMutationPending(false);
        }
      }
    },

    beginEdit(id) {
      const task = findTaskLocal(id);
      if (task) {
        editingId = id;
        if (view && typeof view.startEdit === "function") {
          view.startEdit(task);
        } else if (view && typeof view.setFormTask === "function") {
          view.setFormTask(task);
        }
      }
      return null;
    },

    cancelEdit() {
      editingId = null;
      if (view && typeof view.endEdit === "function") view.endEdit();
      if (view && typeof view.setFormTask === "function") view.setFormTask(null);
      if (view && typeof view.resetForm === "function") view.resetForm();
      return null;
    },

    async toggleTask(id) {
      const task = findTaskLocal(id);
      if (!task) return null;
      return await runMutation(
        () => api.setTaskCompleted(id, !task.completed),
        "Статус задачи изменён"
      );
    },

    async deleteTask(id) {
      return await runMutation(() => api.deleteTask(id), "Задача удалена");
    },

    async resetData() {
      return await runMutation(() => api.resetDemoData(), "Демо-данные восстановлены");
    },

    destroy() {
      if (activeController) {
        activeController.abort();
      }
      return null;
    },
  };
}
