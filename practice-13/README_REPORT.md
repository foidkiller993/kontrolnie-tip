# Отчёт по практической работе № 13

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Выстроить систему автоматизированного тестирования (`unit`, `integration`, `database`) и конвейер проверки качества (`Prettier`, `ESLint`, проверка тестовых маркеров и порогов покрытия) для REST API управления задачами на Node.js и PostgreSQL.

## Выполненные изменения

1. `src/query-builders.js` — упрощённые построители `buildListTasksQuery`, `buildUpdateTaskQuery` и `escapeLikePattern`.
2. `src/task-validation.js` — проверка тела запроса и полей задачи (включая `completed: false` для `PATCH` — вариант 4).
3. `src/store.js` — асинхронные CRUD-методы PostgreSQL и транзакционный `reset()` (`BEGIN` / `COMMIT` / `ROLLBACK`).

## Проверка

- `npm run test:integration` — **11 / 11** пройдено (включая тест варианта 4 на `PATCH { completed: false }`).
- `npm run test:db` — **1 / 1** пройден на реальной БД PostgreSQL 18.6 (`tip_tasks_test`).
- `npm run quality` — Prettier, ESLint, маркеры и пороги покрытия пройдены (**42 / 42** тестов).
