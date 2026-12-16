import { getTaskStats } from "./task-service.js";

export function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-card";
  if (task.completed) {
    li.classList.add("is-completed");
  }
  li.dataset.taskId = String(task.id);

  const titleEl = document.createElement("h3");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;

  const statusEl = document.createElement("span");
  statusEl.className = "task-status";
  statusEl.textContent = task.completed ? "Выполнена" : "В работе";

  const priorityEl = document.createElement("span");
  priorityEl.className = "task-priority";
  const priorityLabels = {
    low: "Низкий",
    medium: "Средний",
    high: "Высокий",
  };
  priorityEl.textContent = priorityLabels[task.priority] || "Средний";

  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.setAttribute("aria-pressed", task.completed ? "true" : "false");

  const toggleSpan = document.createElement("span");
  toggleSpan.className = "action-label";
  toggleSpan.textContent = "Выполнена";
  toggleBtn.append(toggleSpan);

  // Кнопка редактирования (требуется в ПР4)
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.dataset.action = "edit";

  const editSpan = document.createElement("span");
  editSpan.className = "action-label";
  editSpan.textContent = "Изменить";
  editBtn.append(editSpan);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete";

  const deleteSpan = document.createElement("span");
  deleteSpan.className = "action-label";
  deleteSpan.textContent = "Удалить";
  deleteBtn.append(deleteSpan);

  actionsDiv.append(toggleBtn, editBtn, deleteBtn);
  li.append(titleEl, statusEl, priorityEl, actionsDiv);

  return li;
}

export function renderTaskList(listElement, tasks) {
  const cards = tasks.map((task) => createTaskElement(task));
  listElement.replaceChildren(...cards);
}

export function renderSummary(summaryElement, tasks, visibleCount) {
  const stats = getTaskStats(tasks);

  const totalEl = summaryElement.querySelector('[data-stat="total"]');
  const completedEl = summaryElement.querySelector('[data-stat="completed"]');
  const pendingEl = summaryElement.querySelector('[data-stat="pending"]');
  const progressEl = summaryElement.querySelector('[data-stat="progress"]');
  const visibleEl = summaryElement.querySelector('[data-stat="visible"]');

  if (totalEl) totalEl.textContent = String(stats.total);
  if (completedEl) completedEl.textContent = String(stats.completed);
  if (pendingEl) pendingEl.textContent = String(stats.pending);
  if (progressEl) progressEl.textContent = `${stats.progress.toFixed(1)}%`;
  if (visibleEl) visibleEl.textContent = String(visibleCount);
}

export function renderEmptyState(messageElement, total, visibleCount) {
  if (!messageElement) return;

  if (total === 0) {
    messageElement.textContent = "Список задач пуст.";
    messageElement.hidden = false;
  } else if (visibleCount === 0) {
    messageElement.textContent = "Нет задач по выбранному фильтру.";
    messageElement.hidden = false;
  } else {
    messageElement.textContent = "";
    messageElement.hidden = true;
  }
}