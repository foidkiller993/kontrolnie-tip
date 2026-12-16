import { getTaskStats } from "./task-service.js";

const PRIORITY_NAMES = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
};

export function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = task.completed ? "task-card is-completed" : "task-card";
  li.dataset.taskId = String(task.id);

  const titleEl = document.createElement("h3");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;

  const statusEl = document.createElement("span");
  statusEl.className = "task-status";
  statusEl.textContent = task.completed ? "Выполнена" : "В работе";

  const priorityEl = document.createElement("span");
  priorityEl.className = "task-priority";
  priorityEl.textContent = PRIORITY_NAMES[task.priority] || "Средний";

  const actionsBox = document.createElement("div");
  actionsBox.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.setAttribute("aria-pressed", task.completed ? "true" : "false");

  const toggleText = document.createElement("span");
  toggleText.className = "action-label";
  toggleText.textContent = "Выполнена";
  toggleBtn.append(toggleText);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete";

  const deleteText = document.createElement("span");
  deleteText.className = "action-label";
  deleteText.textContent = "Удалить";
  deleteBtn.append(deleteText);

  actionsBox.append(toggleBtn, deleteBtn);
  li.append(titleEl, statusEl, priorityEl, actionsBox);
  return li;
}

export function renderTaskList(listElement, tasks) {
  const nodes = [];
  for (let i = 0; i < tasks.length; i++) {
    nodes.push(createTaskElement(tasks[i]));
  }
  listElement.replaceChildren(...nodes);
}

export function renderSummary(summaryElement, tasks, visibleCount) {
  const stats = getTaskStats(tasks);
  const totalEl = summaryElement.querySelector('[data-stat="total"]');
  const doneEl = summaryElement.querySelector('[data-stat="completed"]');
  const pendingEl = summaryElement.querySelector('[data-stat="pending"]');
  const progressEl = summaryElement.querySelector('[data-stat="progress"]');
  const visibleEl = summaryElement.querySelector('[data-stat="visible"]');

  if (totalEl) totalEl.textContent = String(stats.total);
  if (doneEl) doneEl.textContent = String(stats.completed);
  if (pendingEl) pendingEl.textContent = String(stats.pending);
  if (progressEl) progressEl.textContent = stats.progress.toFixed(1) + "%";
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
