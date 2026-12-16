# Практическая работа № 11 — Схема и SQL-запросы PostgreSQL

**Студент:** Суслов Михаил Дмитриевич, группа ЭФБО-12-25, вариант 4.

## Структура SQL-файлов

- `sql/01_schema.sql` — таблицы `categories` и `tasks`, ограничения `CHECK`, внешний ключ и индекс `idx_tasks_category_id`.
- `sql/02_seed.sql` — наполнение таблиц тестовыми данными.
- `sql/03_queries.sql` — учебные запросы `Q1`–`Q7` (`JOIN`, фильтрация, `ILIKE`, `GROUP BY`, `HAVING`).
- `sql/04_variant.sql` — запрос варианта 4 (подсчёт задач по приоритету в порядке `high`, `medium`, `low`).

## Проверка в PostgreSQL

```bash
psql -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/01_schema.sql
psql -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/02_seed.sql
psql -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -f sql/03_queries.sql
psql -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -f sql/04_variant.sql
psql -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -f checks/schema.check.sql
```
