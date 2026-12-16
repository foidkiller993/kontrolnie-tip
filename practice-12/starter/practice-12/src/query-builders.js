export const taskColumns = 'id, title, completed, priority, category_id AS "categoryId"';

export function escapeLikePattern(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\' || ch === '%' || ch === '_') {
      out += '\\' + ch;
    } else {
      out += ch;
    }
  }
  return out;
}

export function buildListTasksQuery(filters = {}) {
  const whereParts = [];
  const params = [];

  if (filters.completed !== null && filters.completed !== undefined) {
    params.push(filters.completed);
    whereParts.push('completed = $' + params.length);
  }

  if (filters.priority !== null && filters.priority !== undefined) {
    params.push(filters.priority);
    whereParts.push('priority = $' + params.length);
  }

  if (filters.categoryId !== null && filters.categoryId !== undefined) {
    params.push(filters.categoryId);
    whereParts.push('category_id = $' + params.length);
  }

  if (filters.q) {
    params.push('%' + escapeLikePattern(filters.q) + '%');
    whereParts.push("title ILIKE $" + params.length + " ESCAPE '\\'");
  }

  let sql = 'SELECT ' + taskColumns + ' FROM public.tasks';
  if (whereParts.length > 0) {
    sql += ' WHERE ' + whereParts.join(' AND ');
  }
  sql += ' ORDER BY id';

  return { text: sql, values: params };
}

const UPDATE_COLUMNS = {
  title: 'title',
  completed: 'completed',
  priority: 'priority',
  categoryId: 'category_id',
};

export function buildUpdateTaskQuery(id, changes) {
  if (!changes || typeof changes !== 'object') {
    throw new Error('Изменения должны быть объектом.');
  }

  const keys = Object.keys(changes);
  for (let i = 0; i < keys.length; i++) {
    if (!Object.hasOwn(UPDATE_COLUMNS, keys[i])) {
      throw new Error('Неизвестное поле изменения: ' + keys[i]);
    }
  }

  const sets = [];
  const params = [];
  const order = ['title', 'completed', 'priority', 'categoryId'];

  for (let i = 0; i < order.length; i++) {
    const field = order[i];
    if (Object.hasOwn(changes, field)) {
      params.push(changes[field]);
      sets.push(UPDATE_COLUMNS[field] + ' = $' + params.length);
    }
  }

  if (sets.length === 0) {
    throw new Error('Нет полей для изменения.');
  }

  params.push(id);
  const sql =
    'UPDATE public.tasks SET ' +
    sets.join(', ') +
    ' WHERE id = $' +
    params.length +
    ' RETURNING ' +
    taskColumns;

  return { text: sql, values: params };
}
