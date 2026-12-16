function isValidId(id) {
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0;
}

function checkTitle(title) {
  if (typeof title !== "string") {
    return { ok: false, error: "Название должно быть строкой" };
  }
  const clean = title.trim();
  if (clean.length < 1 || clean.length > 100) {
    return { ok: false, error: "Длина названия должна быть от 1 до 100 символов" };
  }
  return { ok: true, value: clean };
}

export function createTask(id, title, priority = "medium") {
  if (!isValidId(id)) {
    return { ok: false, error: "Некорректный ID задачи" };
  }
  const titleCheck = checkTitle(title);
  if (!titleCheck.ok) {
    return titleCheck;
  }
  if (priority !== "low" && priority !== "medium" && priority !== "high") {
    return { ok: false, error: "Некорректный приоритет задачи" };
  }
  return {
    ok: true,
    task: {
      id: id,
      title: titleCheck.value,
      completed: false,
      priority: priority,
    },
  };
}

export function findTaskById(tasks, id) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      return tasks[i];
    }
  }
  return undefined;
}

export function getPendingTasks(tasks) {
  const result = [];
  for (let i = 0; i < tasks.length; i++) {
    if (!tasks[i].completed) {
      result.push(tasks[i]);
    }
  }
  return result;
}

export function getTaskTitles(tasks) {
  const titles = [];
  for (let i = 0; i < tasks.length; i++) {
    titles.push(tasks[i].title);
  }
  return titles;
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  let completed = 0;
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].completed) {
      completed += 1;
    }
  }
  const pending = total - completed;
  const progress = total > 0 ? (completed / total) * 100 : 0;
  return { total: total, completed: completed, pending: pending, progress: progress };
}

export function addTask(tasks, id, title, priority = "medium") {
  if (findTaskById(tasks, id)) {
    return { ok: false, error: "Задача с таким ID уже существует" };
  }
  const created = createTask(id, title, priority);
  if (!created.ok) {
    return created;
  }
  const next = [];
  for (let i = 0; i < tasks.length; i++) {
    next.push(tasks[i]);
  }
  next.push(created.task);
  return { ok: true, tasks: next };
}

export function setTaskCompleted(tasks, id, completed) {
  if (typeof completed !== "boolean") {
    return { ok: false, error: "Статус выполнения должен быть булевым значением" };
  }
  if (!findTaskById(tasks, id)) {
    return { ok: false, error: "Задача с указанным ID не найдена" };
  }
  const next = [];
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      next.push({ ...tasks[i], completed: completed });
    } else {
      next.push(tasks[i]);
    }
  }
  return { ok: true, tasks: next };
}

export function updateTask(tasks, id, title, priority) {
  if (!isValidId(id)) {
    return { ok: false, error: "Некорректный ID задачи" };
  }
  const titleCheck = checkTitle(title);
  if (!titleCheck.ok) {
    return titleCheck;
  }
  if (priority !== "low" && priority !== "medium" && priority !== "high") {
    return { ok: false, error: "Некорректный приоритет задачи" };
  }
  if (!findTaskById(tasks, id)) {
    return { ok: false, error: "Задача с указанным ID не найдена" };
  }
  const next = [];
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      next.push({ ...tasks[i], title: titleCheck.value, priority: priority });
    } else {
      next.push(tasks[i]);
    }
  }
  return { ok: true, tasks: next };
}

export function renameTask(tasks, id, title) {
  const titleCheck = checkTitle(title);
  if (!titleCheck.ok) {
    return titleCheck;
  }
  if (!findTaskById(tasks, id)) {
    return { ok: false, error: "Задача с указанным ID не найдена" };
  }
  const next = [];
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      next.push({ ...tasks[i], title: titleCheck.value });
    } else {
      next.push(tasks[i]);
    }
  }
  return { ok: true, tasks: next };
}

export function removeTask(tasks, id) {
  if (!findTaskById(tasks, id)) {
    return { ok: false, error: "Задача с указанным ID не найдена" };
  }
  const next = [];
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id !== id) {
      next.push(tasks[i]);
    }
  }
  return { ok: true, tasks: next };
}
