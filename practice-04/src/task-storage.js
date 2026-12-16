export const STORAGE_VERSION = 1;

function copyTaskList(list) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    result.push({ ...list[i] });
  }
  return result;
}

export function isValidTaskList(value) {
  if (!Array.isArray(value)) return false;
  const seenIds = new Set();
  for (let i = 0; i < value.length; i++) {
    const item = value[i];
    if (!item || typeof item !== "object") return false;
    if (typeof item.id !== "number" || !Number.isSafeInteger(item.id) || item.id <= 0) {
      return false;
    }
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);

    if (typeof item.title !== "string") return false;
    const clean = item.title.trim();
    if (clean.length < 1 || item.title.length > 100) return false;
    if (typeof item.completed !== "boolean") return false;
    if (item.priority !== "low" && item.priority !== "medium" && item.priority !== "high") {
      return false;
    }
  }
  return true;
}

export function loadTasks(storage, key, fallbackTasks) {
  const fallbackCopy = copyTaskList(fallbackTasks);
  try {
    const rawText = storage.getItem(key);
    if (rawText === null) {
      return { ok: true, source: "initial", tasks: fallbackCopy };
    }
    const parsed = JSON.parse(rawText);
    if (!parsed || parsed.version !== STORAGE_VERSION || !isValidTaskList(parsed.tasks)) {
      return {
        ok: false,
        source: "fallback",
        tasks: fallbackCopy,
        error: "Некорректная схема данных в хранилище",
      };
    }
    return { ok: true, source: "storage", tasks: copyTaskList(parsed.tasks) };
  } catch (err) {
    return {
      ok: false,
      source: "fallback",
      tasks: fallbackCopy,
      error: err.message || "Ошибка чтения хранилища",
    };
  }
}

export function saveTasks(storage, key, tasks) {
  if (!isValidTaskList(tasks)) {
    return { ok: false, error: "Попытка сохранить некорректный список задач" };
  }
  try {
    const dataToSave = {
      version: STORAGE_VERSION,
      tasks: copyTaskList(tasks),
    };
    storage.setItem(key, JSON.stringify(dataToSave));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "Ошибка записи в хранилище" };
  }
}

export function removeSavedTasks(storage, key) {
  try {
    storage.removeItem(key);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "Ошибка удаления из хранилища" };
  }
}
