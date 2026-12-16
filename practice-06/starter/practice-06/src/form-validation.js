export function validateTaskDraft(draft, categories = []) {
  const errors = {};
  if (!draft || typeof draft !== "object") {
    return {
      valid: false,
      value: null,
      errors: { form: "Неверный формат данных" },
    };
  }

  let title = "";
  if (typeof draft.title !== "string") {
    errors.title = "Название должно быть строкой";
  } else {
    title = draft.title.trim();
    if (title.length < 1 || title.length > 100) {
      errors.title = "Название должно содержать от 1 до 100 символов";
    }
  }

  const priority = draft.priority;
  if (priority !== "low" && priority !== "medium" && priority !== "high") {
    errors.priority = "Некорректный приоритет";
  }

  const categoryId = Number(draft.categoryId);
  let hasCategory = false;
  for (let i = 0; i < categories.length; i++) {
    if (categories[i].id === categoryId) {
      hasCategory = true;
      break;
    }
  }
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0 || !hasCategory) {
    errors.categoryId = "Выберите существующую категорию";
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid: valid,
    value: valid ? { title: title, priority: priority, categoryId: categoryId } : null,
    errors: errors,
  };
}
