import { categories as seedCategories, tasks as seedTasks } from './data.js';
import { selectTasks, findTask } from './task-service.js';

const defaultFilters = { completed: null, priority: null, categoryId: null, q: '' };

function copyList(items) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    out.push({ ...items[i] });
  }
  return out;
}

export function createStore() {
  let tasks = [];
  let nextId = 1;
  const categories = copyList(seedCategories);

  function reset() {
    tasks = copyList(seedTasks);
    let maxId = 0;
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].id > maxId) {
        maxId = tasks[i].id;
      }
    }
    nextId = maxId + 1;
    return { reset: true, total: tasks.length };
  }

  reset();

  return {
    listTasks(filters = defaultFilters) {
      const found = selectTasks(tasks, filters);
      return copyList(found);
    },
    getTask(id) {
      const item = findTask(tasks, id);
      return item ? { ...item } : null;
    },
    listCategories() {
      return copyList(categories);
    },
    reset,
    createTask(data) {
      const newTask = {
        id: nextId,
        title: data.title,
        completed: false,
        priority: data.priority,
        categoryId: data.categoryId,
      };
      nextId += 1;
      tasks.push(newTask);
      return { ...newTask };
    },
    updateTask(id, changes) {
      for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
          const updated = {
            ...tasks[i],
            ...changes,
            id: tasks[i].id,
          };
          tasks[i] = updated;
          return { ...updated };
        }
      }
      return null;
    },
    deleteTask(id) {
      for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
          tasks.splice(i, 1);
          return true;
        }
      }
      return false;
    },
  };
}
