import { ApiError } from './errors.js';

const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
const CREATE_KEYS = ['title', 'priority', 'categoryId'];
const PATCH_KEYS = ['title', 'completed', 'priority', 'categoryId'];

function checkPlainObject(val) {
  if (val === null) return false;
  if (typeof val !== 'object') return false;
  if (Array.isArray(val)) return false;
  return true;
}

export function validateTaskInput(body, options = {}) {
  const partial = Boolean(options.partial);
  const categoryIds = options.categoryIds;

  if (!checkPlainObject(body)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Тело запроса должно быть JSON-объектом.', {
      body: 'Ожидается JSON-объект.',
    });
  }

  if (!(categoryIds instanceof Set)) {
    throw new TypeError('categoryIds должен быть Set.');
  }

  const allowedKeys = partial ? PATCH_KEYS : CREATE_KEYS;
  const errors = Object.create(null);

  const proto = Object.getPrototypeOf(body);
  if (proto !== Object.prototype && proto !== null) {
    errors['__proto__'] = 'Запрещённое поле.';
  }

  const keys = Object.keys(body);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (!allowedKeys.includes(key)) {
      errors[key] = 'Неизвестное или запрещённое поле.';
    }
  }

  if (!partial) {
    for (let i = 0; i < CREATE_KEYS.length; i++) {
      const reqKey = CREATE_KEYS[i];
      if (!Object.hasOwn(body, reqKey)) {
        errors[reqKey] = 'Поле обязательно.';
      }
    }
  } else {
    let foundAllowed = false;
    for (let i = 0; i < keys.length; i++) {
      if (allowedKeys.includes(keys[i])) {
        foundAllowed = true;
        break;
      }
    }
    if (!foundAllowed) {
      errors.body = 'Нужно передать хотя бы одно поле для обновления.';
    }
  }

  const clean = {};

  if (Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string') {
      errors.title = 'Название должно быть строкой.';
    } else {
      const text = body.title.trim();
      if (text.length < 1 || text.length > 100) {
        errors.title = 'Название должно быть от 1 до 100 символов.';
      } else {
        clean.title = text;
      }
    }
  }

  if (Object.hasOwn(body, 'completed')) {
    if (typeof body.completed !== 'boolean') {
      errors.completed = 'Поле completed должно быть true или false.';
    } else {
      clean.completed = body.completed;
    }
  }

  if (Object.hasOwn(body, 'priority')) {
    if (typeof body.priority !== 'string' || !ALLOWED_PRIORITIES.includes(body.priority)) {
      errors.priority = 'Приоритет должен быть low, medium или high.';
    } else {
      clean.priority = body.priority;
    }
  }

  if (Object.hasOwn(body, 'categoryId')) {
    if (!Number.isInteger(body.categoryId) || body.categoryId < 1) {
      errors.categoryId = 'categoryId должен быть положительным целым числом.';
    } else if (!categoryIds.has(body.categoryId)) {
      errors.categoryId = 'Категория с таким id не найдена.';
    } else {
      clean.categoryId = body.categoryId;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Ошибка валидации данных задачи.', errors);
  }

  return clean;
}
