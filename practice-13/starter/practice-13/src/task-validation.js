import { ApiError } from './errors.js';

const PRIORITIES = ['low', 'medium', 'high'];
const CREATE_FIELDS = ['title', 'priority', 'categoryId'];
const PATCH_FIELDS = ['title', 'completed', 'priority', 'categoryId'];

function checkPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  if (!checkPlainObject(value)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Тело должно быть JSON-объектом.');
  }
  if (!(categoryIds instanceof Set)) {
    throw new TypeError('categoryIds должен быть Set.');
  }

  const allowed = partial ? PATCH_FIELDS : CREATE_FIELDS;
  const details = Object.create(null);
  const keys = Object.keys(value);

  for (let i = 0; i < keys.length; i += 1) {
    const name = keys[i];
    if (!allowed.includes(name)) {
      details[name] = 'Неизвестное или запрещённое поле.';
    }
  }

  if (!partial) {
    for (let i = 0; i < CREATE_FIELDS.length; i += 1) {
      const reqName = CREATE_FIELDS[i];
      if (!Object.hasOwn(value, reqName)) {
        details[reqName] = 'Поле обязательно.';
      }
    }
  } else {
    let hasAnyAllowed = false;
    for (let i = 0; i < keys.length; i += 1) {
      if (allowed.includes(keys[i])) {
        hasAnyAllowed = true;
        break;
      }
    }
    if (!hasAnyAllowed) {
      details.body = 'Нужно передать хотя бы одно изменяемое поле.';
    }
  }

  const result = {};

  if (Object.hasOwn(value, 'title')) {
    if (typeof value.title !== 'string') {
      details.title = 'Название должно быть строкой.';
    } else {
      const cleanTitle = value.title.trim();
      if (cleanTitle.length < 1 || cleanTitle.length > 100) {
        details.title = 'Длина названия после trim должна быть от 1 до 100.';
      } else {
        result.title = cleanTitle;
      }
    }
  }

  if (Object.hasOwn(value, 'completed')) {
    if (typeof value.completed !== 'boolean') {
      details.completed = 'Статус должен быть boolean.';
    } else {
      result.completed = value.completed;
    }
  }

  if (Object.hasOwn(value, 'priority')) {
    if (typeof value.priority !== 'string' || !PRIORITIES.includes(value.priority)) {
      details.priority = 'Приоритет должен быть low, medium или high.';
    } else {
      result.priority = value.priority;
    }
  }

  if (Object.hasOwn(value, 'categoryId')) {
    if (
      !Number.isInteger(value.categoryId) ||
      value.categoryId < 1 ||
      value.categoryId > 2147483647
    ) {
      details.categoryId = 'categoryId должен быть положительным integer PostgreSQL.';
    } else if (!categoryIds.has(value.categoryId)) {
      details.categoryId = 'Категория не найдена.';
    } else {
      result.categoryId = value.categoryId;
    }
  }

  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Проверьте данные задачи.', details);
  }

  return result;
}
