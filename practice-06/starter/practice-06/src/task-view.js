/**
 * Создает DOM-элемент карточки задачи.
 * @param {Object} task - Объект задачи с сервера.
 * @param {Object|string} category - Объект категории {id, name} или строка названия.
 */
export function createTaskElement(task, category) {
  const li = document.createElement("li");
  li.className = "task-card";
  li.dataset.taskId = String(task.id);

  if (task.completed) {
    li.classList.add("completed", "is-completed");
  }

  // Название задачи (Защищено от XSS через textContent)
  const titleSpan = document.createElement("span");
  titleSpan.className = "task-title";
  titleSpan.textContent = task.title;

  const metaDiv = document.createElement("div");
  metaDiv.className = "task-meta";

  // Локализация приоритета
  const prioritySpan = document.createElement("span");
  prioritySpan.className = `badge priority-${task.priority}`;
  const priorityMap = { low: "Низкий", medium: "Средний", high: "Высокий" };
  prioritySpan.textContent = priorityMap[task.priority] || task.priority;

  // Название категории (Селектор .task-category обязателен для тестов)
  const catSpan = document.createElement("span");
  catSpan.className = "badge category-badge task-category";
  
  // Безопасно извлекаем имя независимо от того, передан объект или строка
  if (category && typeof category === "object") {
    catSpan.textContent = category.name || "";
  } else {
    catSpan.textContent = String(category || "");
  }

  metaDiv.append(prioritySpan, catSpan);

  // Блок интерактивных действий
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.dataset.action = "toggle";
  const toggleLabel = document.createElement("span");
  toggleLabel.className = "action-label";
  toggleLabel.textContent = task.completed ? "В работу" : "Выполнить";
  toggleBtn.append(toggleLabel);

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.dataset.action = "edit";
  const editLabel = document.createElement("span");
  editLabel.className = "action-label";
  editLabel.textContent = "Изменить";
  editBtn.append(editLabel);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete";
  const deleteLabel = document.createElement("span");
  deleteLabel.className = "action-label";
  deleteLabel.textContent = "Удалить";
  deleteBtn.append(deleteLabel);

  actionsDiv.append(toggleBtn, editBtn, deleteBtn);
  li.append(titleSpan, metaDiv, actionsDiv);

  return li;
}

/**
 * Отрисовывает список задач в контейнере.
 * @param {HTMLElement} container - Родительский элемент (ul).
 * @param {Array} tasks - Массив задач.
 * @param {Array} categories - Массив доступных категорий.
 */
export function renderTaskList(container, tasks, categories) {
  // Сохраняем объекты категорий целиком, чтобы передать их в createTaskElement
  const categoryMap = new Map((categories || []).map((c) => [c.id, c]));
  
  const elements = (tasks || []).map((task) => {
    const category = categoryMap.get(task.categoryId) || "";
    return createTaskElement(task, category);
  });
  
  // replaceChildren предотвращает накопление старых элементов (Обязательное требование)
  container.replaceChildren(...elements);
}
