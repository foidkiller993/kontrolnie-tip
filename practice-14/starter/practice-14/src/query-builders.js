export const taskColumns = 'id, title, completed, priority, category_id AS "categoryId"';

export function escapeLikePattern(text) {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\\' || ch === '%' || ch === '_') {
      out += '\\' + ch;
    } else {
      out += ch;
    }
  }
  return out;
}

export function buildListTasksQuery(filters) {
  const parts = [];
  const params = [];

  if (filters.completed !== null) {
    params.push(filters.completed);
    parts.push('completed = $' + params.length);
  }
  if (filters.priority !== null) {
    params.push(filters.priority);
    parts.push('priority = $' + params.length);
  }
  if (filters.categoryId !== null) {
    params.push(filters.categoryId);
    parts.push('category_id = $' + params.length);
  }
  if (filters.q) {
    params.push('%' + escapeLikePattern(filters.q) + '%');
    parts.push('title ILIKE $' + params.length + " ESCAPE '\\'");
  }

  let sql = 'SELECT ' + taskColumns + ' FROM public.tasks';
  if (parts.length > 0) {
    sql += ' WHERE ' + parts.join(' AND ');
  }
  sql += ' ORDER BY id';

  return { text: sql, values: params };
}

const UPDATE_FIELD_MAP = {
  title: 'title',
  completed: 'completed',
  priority: 'priority',
  categoryId: 'category_id',
};

const UPDATE_FIELD_ORDER = ['title', 'completed', 'priority', 'categoryId'];

export function buildUpdateTaskQuery(id, changes) {
  const keys = Object.keys(changes);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!Object.hasOwn(UPDATE_FIELD_MAP, key)) {
      throw new TypeError('Неизвестное поле изменения: ' + key);
    }
  }

  const sets = [];
  const params = [];
  for (let i = 0; i < UPDATE_FIELD_ORDER.length; i += 1) {
    const field = UPDATE_FIELD_ORDER[i];
    if (Object.hasOwn(changes, field)) {
      params.push(changes[field]);
      sets.push(UPDATE_FIELD_MAP[field] + ' = $' + params.length);
    }
  }

  if (sets.length === 0) {
    throw new TypeError('Нужно хотя бы одно поле изменения.');
  }

  params.push(id);
  const text =
    'UPDATE public.tasks SET ' +
    sets.join(', ') +
    ' WHERE id = $' +
    params.length +
    ' RETURNING ' +
    taskColumns;

  return { text, values: params };
}
