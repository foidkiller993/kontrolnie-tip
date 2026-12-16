import { demoTasks, variantTasks } from "./data.js";
import { findTaskById, setTaskCompleted, removeTask } from "./task-service.js";
import { getVisibleTasks } from "./task-selectors.js";
import { renderTaskList, renderSummary, renderEmptyState } from "./task-view.js";

const params = new URLSearchParams(window.location.search);
const useVariant = params.get("dataset") === "variant";
const sourceList = useVariant ? variantTasks : demoTasks;

let currentTasks = [];
for (let i = 0; i < sourceList.length; i++) {
  currentTasks.push({ ...sourceList[i] });
}
let currentFilter = "all";

const listEl = document.querySelector("#task-list");
const summaryEl = document.querySelector("#task-summary");
const emptyEl = document.querySelector("#empty-message");
const messageEl = document.querySelector("#operation-message");
const filtersBox = document.querySelector("#task-filters");

function showMessage(text) {
  if (messageEl) {
    messageEl.textContent = text;
  }
}

function restoreTaskFocus(id, action) {
  const card = listEl.querySelector(`li[data-task-id="${id}"]`);
  if (card) {
    const btn = card.querySelector(`button[data-action="${action}"]`);
    if (btn) {
      btn.focus();
      return;
    }
  }
  const activeBtn = filtersBox.querySelector("button.is-active");
  if (activeBtn) {
    activeBtn.focus();
  }
}

export function renderApp() {
  const visible = getVisibleTasks(currentTasks, currentFilter);
  renderTaskList(listEl, visible);
  renderSummary(summaryEl, currentTasks, visible.length);
  renderEmptyState(emptyEl, currentTasks.length, visible.length);

  const buttons = filtersBox.querySelectorAll("button[data-filter]");
  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];
    const active = btn.dataset.filter === currentFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  }
}

export function handleTaskListClick(event) {
  if (!(event.target instanceof Element)) return;
  const btn = event.target.closest("button[data-action]");
  if (!btn || !listEl.contains(btn)) return;

  const action = btn.dataset.action;
  if (action !== "toggle" && action !== "delete") return;

  const card = btn.closest("li[data-task-id]");
  if (!card) return;

  const id = Number(card.dataset.taskId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    showMessage("Некорректный идентификатор задачи.");
    return;
  }

  if (action === "toggle") {
    const found = findTaskById(currentTasks, id);
    if (!found) {
      showMessage("Задача не найдена.");
      return;
    }
    const res = setTaskCompleted(currentTasks, id, !found.completed);
    if (res.ok) {
      currentTasks = res.tasks;
      showMessage("");
      renderApp();
      restoreTaskFocus(id, "toggle");
    } else {
      showMessage(res.error);
    }
    return;
  }

  const res = removeTask(currentTasks, id);
  if (res.ok) {
    currentTasks = res.tasks;
    showMessage("");
    renderApp();
    restoreTaskFocus(id, "delete");
  } else {
    showMessage(res.error);
  }
}

export function handleFilterClick(event) {
  if (!(event.target instanceof Element)) return;
  const btn = event.target.closest("button[data-filter]");
  if (!btn || !filtersBox.contains(btn)) return;

  const value = btn.dataset.filter;
  if (value === "all" || value === "pending" || value === "completed") {
    currentFilter = value;
    showMessage("");
    renderApp();
  }
}

if (listEl) listEl.addEventListener("click", handleTaskListClick);
if (filtersBox) filtersBox.addEventListener("click", handleFilterClick);

renderApp();
