import { variantTasks, demoTasks } from "./data.js";
import { findTaskById, setTaskCompleted, removeTask, addTask, updateTask } from "./task-service.js";
import { getVisibleTasks } from "./task-selectors.js";
import { renderTaskList, renderSummary, renderEmptyState } from "./task-view.js";
import { validateTaskDraft } from "./form-validation.js";
import { loadTasks, saveTasks, removeSavedTasks } from "./task-storage.js";

const urlParams = new URLSearchParams(window.location.search);
const isVariant = urlParams.get("dataset") === "variant";
const isCheckMode = urlParams.get("mode") === "check";

const baseTasks = isVariant ? variantTasks : demoTasks;
const datasetType = isVariant ? "variant" : "demo";

const storageKey = isCheckMode
  ? `tip-js-practice-04:checks:${datasetType}`
  : `tip-js-practice-04:${datasetType}`;

const loadResult = loadTasks(localStorage, storageKey, baseTasks);
let currentTasks = loadResult.tasks;
let currentFilter = "all";
let editingId = null;

const listElement = document.querySelector("#task-list");
const summaryElement = document.querySelector("#task-summary");
const emptyMessageElement = document.querySelector("#empty-message");
const operationMessageElement = document.querySelector("#operation-message");
const filterButtonsContainer = document.querySelector("#task-filters");
const formElement = document.querySelector("#task-form");
const storageStatusElement = document.querySelector("#storage-status");
const resetBtn = document.querySelector("#reset-data");
const cancelEditBtn = document.querySelector("#cancel-edit");

function updateStorageStatus() {
  if (!storageStatusElement) return;
  storageStatusElement.className = "storage-status";
  if (!loadResult.ok) {
    storageStatusElement.classList.add("is-warning");
    storageStatusElement.textContent = `Предупреждение: ${loadResult.error}. Используется исходный набор.`;
  } else if (loadResult.source === "storage") {
    storageStatusElement.textContent = "Данные восстановлены из локального хранилища.";
  } else {
    storageStatusElement.textContent = "Используется исходный набор задач.";
  }
}

function restoreTaskFocus(id, action) {
  if (!listElement) return;
  const card = listElement.querySelector(`li[data-task-id="${id}"]`);
  if (card) {
    const btn = card.querySelector(`button[data-action="${action}"]`);
    if (btn) {
      btn.focus();
      return;
    }
  }
  if (filterButtonsContainer) {
    const activeFilterBtn = filterButtonsContainer.querySelector("button.is-active");
    if (activeFilterBtn) activeFilterBtn.focus();
  }
}

function setFormMode(id) {
  const idInput = document.querySelector("#task-id");
  const titleInput = document.querySelector("#task-title");
  const priorityInput = document.querySelector("#task-priority");
  const submitBtn = document.querySelector("#form-submit");

  clearFormErrors();

  if (id === null) {
    editingId = null;
    if (formElement) formElement.reset();
    if (idInput) idInput.disabled = false;
    if (submitBtn) submitBtn.textContent = "Добавить задачу";
    if (cancelEditBtn) cancelEditBtn.hidden = true;
  } else {
    const task = findTaskById(currentTasks, id);
    if (!task) return;
    editingId = id;
    if (idInput) {
      idInput.value = task.id;
      idInput.disabled = true;
    }
    if (titleInput) titleInput.value = task.title;
    if (priorityInput) priorityInput.value = task.priority;
    if (submitBtn) submitBtn.textContent = "Сохранить изменения";
    if (cancelEditBtn) cancelEditBtn.hidden = false;
  }
}

function clearFormErrors() {
  ["id", "title", "priority"].forEach((field) => {
    const errEl = document.querySelector(`#task-${field}-error`);
    const fieldEl = document.querySelector(`#task-${field}`);
    if (fieldEl) fieldEl.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
  });
}

export function renderApp() {
  const visibleTasks = getVisibleTasks(currentTasks, currentFilter);

  if (listElement) renderTaskList(listElement, visibleTasks);
  if (summaryElement) renderSummary(summaryElement, currentTasks, visibleTasks.length);
  if (emptyMessageElement) renderEmptyState(emptyMessageElement, currentTasks.length, visibleTasks.length);

  if (filterButtonsContainer) {
    const filterBtns = filterButtonsContainer.querySelectorAll("button[data-filter]");
    filterBtns.forEach((btn) => {
      const isCurrent = btn.dataset.filter === currentFilter;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
  }
  updateStorageStatus();
}

export function handleTaskListClick(event) {
  if (!(event.target instanceof Element)) return;

  const btn = event.target.closest("button[data-action]");
  if (!btn || !listElement.contains(btn)) return;

  const action = btn.dataset.action;
  const card = btn.closest("li[data-task-id]");
  if (!card) return;

  const id = Number(card.dataset.taskId);
  if (!Number.isSafeInteger(id) || id <= 0) return;

  if (action === "toggle") {
    const task = findTaskById(currentTasks, id);
    if (!task) return;
    const res = setTaskCompleted(currentTasks, id, !task.completed);
    if (res.ok) {
      currentTasks = res.tasks;
      saveTasks(localStorage, storageKey, currentTasks);
      renderApp();
      restoreTaskFocus(id, "toggle");
    }
  } else if (action === "delete") {
    const res = removeTask(currentTasks, id);
    if (res.ok) {
      currentTasks = res.tasks;
      if (editingId === id) setFormMode(null);
      saveTasks(localStorage, storageKey, currentTasks);
      renderApp();
      restoreTaskFocus(id, "delete");
    }
  } else if (action === "edit") {
    setFormMode(id);
  }
}

export function handleFilterClick(event) {
  if (!(event.target instanceof Element)) return;

  const btn = event.target.closest("button[data-filter]");
  if (!btn || !filterButtonsContainer.contains(btn)) return;

  const filterValue = btn.dataset.filter;
  if (["all", "pending", "completed"].includes(filterValue)) {
    currentFilter = filterValue;
    renderApp();
  }
}

if (formElement) {
  formElement.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors();

    const formData = new FormData(formElement);
    const draft = {
      id: editingId !== null ? editingId : formData.get("id"),
      title: formData.get("title"),
      priority: formData.get("priority"),
    };

    const validation = validateTaskDraft(draft, currentTasks, editingId);

    if (!validation.ok) {
      for (const [field, errText] of Object.entries(validation.errors)) {
        const inputEl = document.querySelector(`#task-${field}`);
        const errEl = document.querySelector(`#task-${field}-error`);
        if (inputEl) inputEl.setAttribute("aria-invalid", "true");
        if (errEl) errEl.textContent = errText;
      }
      return;
    }

    let serviceRes;
    if (editingId === null) {
      serviceRes = addTask(currentTasks, validation.value.id, validation.value.title, validation.value.priority);
    } else {
      serviceRes = updateTask(currentTasks, editingId, validation.value.title, validation.value.priority);
    }

    if (serviceRes.ok) {
      currentTasks = serviceRes.tasks;
      saveTasks(localStorage, storageKey, currentTasks);
      setFormMode(null);
      renderApp();
    }
  });
}

if (cancelEditBtn) {
  cancelEditBtn.addEventListener("click", () => {
    setFormMode(null);
  });
}

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    removeSavedTasks(localStorage, storageKey);
    currentTasks = baseTasks.map((t) => ({ ...t }));
    loadResult.ok = true;
    loadResult.source = "initial";
    setFormMode(null);
    renderApp();
  });
}

if (listElement) listElement.addEventListener("click", handleTaskListClick);
if (filterButtonsContainer) filterButtonsContainer.addEventListener("click", handleFilterClick);

renderApp();