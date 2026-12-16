import { findTaskById } from "./task-service.js";

const VALID_PRIORITIES = ["low", "medium", "high"];

export function validateTaskDraft(draft, tasks, editingId = null) {
  const errors = {};
  const editing = editingId !== null;
  let finalId;

  if (!editing) {
    const rawId = draft.id;
    const parsedId = Number(rawId);
    if (
      rawId === "" ||
      rawId === undefined ||
      rawId === null ||
      Number.isNaN(parsedId) ||
      !Number.isSafeInteger(parsedId) ||
      parsedId <= 0
    ) {
      errors.id = "ID должен быть положительным целым числом";
    } else if (findTaskById(tasks, parsedId)) {
      errors.id = "Задача с таким ID уже существует";
    } else {
      finalId = parsedId;
    }
  } else {
    finalId = editingId;
    if (!findTaskById(tasks, finalId)) {
      errors.id = "Редактируемая задача не найдена";
    }
  }

  let cleanTitle = "";
  if (typeof draft.title !== "string") {
    errors.title = "Название должно быть строкой";
  } else {
    cleanTitle = draft.title.trim();
    if (cleanTitle.length < 1 || cleanTitle.length > 100) {
      errors.title = "Длина названия должна быть от 1 до 100 символов";
    }
  }

  if (!VALID_PRIORITIES.includes(draft.priority)) {
    errors.priority = "Некорректный приоритет";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors: errors };
  }

  return {
    ok: true,
    value: {
      id: finalId,
      title: cleanTitle,
      priority: draft.priority,
    },
  };
}
