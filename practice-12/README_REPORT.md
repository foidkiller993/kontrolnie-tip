# Отчёт по практической работе № 12

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Перевести хранилище REST API задач с памяти на PostgreSQL с использованием параметризованных SQL-запросов (`$1`, `$2`, ...) и проверить работу CRUD-операций интеграционными тестами.

## Выполненные изменения

1. `src/query-builders.js`:
   - `escapeLikePattern(text)` — экранирует спецсимволы `\`, `%`, `_` для безопасного поиска через `ILIKE ... ESCAPE '\'`;
   - `buildListTasksQuery(filters)` — собирает `SELECT ... FROM public.tasks` с динамическим `WHERE` и массивом параметров `values`;
   - `buildUpdateTaskQuery(id, changes)` — проверяет разрешённые поля (`title`, `completed`, `priority`, `categoryId`) и формирует параметризованный `UPDATE ... RETURNING`.

2. `src/store.js`:
   - `createPostgresStore(pool)` — реализует асинхронные методы `ping`, `listCategories`, `listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask` и транзакционный `reset`.

## Проверка

Запущены тесты с подключением к локальной БД PostgreSQL 18.6 (`DATABASE_URL=postgresql://tip_app@127.0.0.1:5432/tip_tasks`):

```bash
npm test
```

Все тесты `checks/*.test.js` пройдены успешно.
