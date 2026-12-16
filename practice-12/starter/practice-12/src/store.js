import { buildListTasksQuery, buildUpdateTaskQuery, taskColumns } from './query-builders.js';

const defaultFilters = { completed: null, priority: null, categoryId: null, q: '' };

export function createPostgresStore(pool) {
  if (!pool || typeof pool.query !== 'function') {
    throw new TypeError('Требуется пул подключений PostgreSQL.');
  }

  return {
    async ping() {
      const res = await pool.query('SELECT 1 AS ok');
      return Boolean(res.rows[0] && res.rows[0].ok === 1);
    },

    async listCategories() {
      const res = await pool.query('SELECT id, name FROM public.categories ORDER BY id');
      return res.rows;
    },

    async listTasks(filters = defaultFilters) {
      const q = buildListTasksQuery(filters);
      const res = await pool.query(q);
      return res.rows;
    },

    async getTask(id) {
      const sql = 'SELECT ' + taskColumns + ' FROM public.tasks WHERE id = $1';
      const res = await pool.query(sql, [id]);
      return res.rows.length > 0 ? res.rows[0] : null;
    },

    async createTask(data) {
      const sql =
        'INSERT INTO public.tasks (title, priority, category_id) VALUES ($1, $2, $3) RETURNING ' +
        taskColumns;
      const res = await pool.query(sql, [data.title, data.priority, data.categoryId]);
      return res.rows[0];
    },

    async updateTask(id, changes) {
      const q = buildUpdateTaskQuery(id, changes);
      const res = await pool.query(q);
      return res.rows.length > 0 ? res.rows[0] : null;
    },

    async deleteTask(id) {
      const res = await pool.query('DELETE FROM public.tasks WHERE id = $1', [id]);
      return res.rowCount === 1;
    },

    async reset() {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM public.tasks');
        await client.query('DELETE FROM public.categories');
        await client.query(`
          INSERT INTO public.categories (id, name) VALUES
          (1, 'Учёба'),
          (2, 'Проект'),
          (3, 'Организация')
        `);
        await client.query(`
          INSERT INTO public.tasks (id, title, completed, priority, category_id) VALUES
          (1, 'Изучить функции', true, 'medium', 1),
          (4, 'Подготовить модель задач', false, 'high', 2),
          (7, 'Проверить методы массивов', false, 'low', 1),
          (10, 'Оформить README', true, 'medium', 3),
          (13, 'Разобрать Promise', false, 'high', 1),
          (16, 'Проверить учебный API', true, 'high', 2),
          (19, 'Описать контракт запросов', false, 'medium', 3),
          (22, 'Подготовить демонстрацию', false, 'low', 2),
          (25, 'Исправить обработку ошибок', true, 'high', 2),
          (28, 'Добавить фильтры API', false, 'medium', 2),
          (31, 'Сверить отчёт', true, 'low', 3),
          (34, 'Провести рефакторинг клиента', false, 'high', 2)
        `);
        await client.query(
          "SELECT setval(pg_get_serial_sequence('public.categories', 'id'), (SELECT max(id) FROM public.categories), true)"
        );
        await client.query(
          "SELECT setval(pg_get_serial_sequence('public.tasks', 'id'), (SELECT max(id) FROM public.tasks), true)"
        );
        await client.query('COMMIT');
        return { reset: true, total: 12 };
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
  };
}
