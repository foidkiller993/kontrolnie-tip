# Практическая работа № 12 — Подключение Express API к PostgreSQL

**Студент:** Суслов Михаил Дмитриевич, группа ЭФБО-12-25, вариант 4.

## Описание

Хранилище задач переведено на PostgreSQL через драйвер `pg`:
- `src/query-builders.js` — параметризованные построители `SELECT` и `UPDATE`;
- `src/store.js` — реализация `createPostgresStore(pool)` для всех операций API.

## Запуск тестов

```bash
npm install
$env:DATABASE_URL="postgresql://tip_app@127.0.0.1:5432/tip_tasks"
npm test
```
