# Отчёт по практической работе № 14

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Подготовить релизную конфигурацию (`1.0.0`) REST API задач: раздельные healthcheck-маршруты, структурированное JSON-логирование, корректное завершение по сигналам, контейнеризацию (`Dockerfile`, `compose.yaml`) и CI/CD (`.github/workflows/quality.yml`).

## Выполненные изменения

1. `src/health.js` — эндпоинты `GET /health/live` (`{ status: 'ok' }`) и `GET /health/ready` (возвращает `503 not_ready` при остановке сервера — вариант 4 — или ошибке БД, и `200 ready` с `version` в рабочем состоянии).
2. `src/logger.js` — структурированный JSON-логгер `createLogger` и middleware `requestLogger` с заголовком `X-Request-Id` и маскированием секретных ключей (`password`, `authorization`, `cookie`, `connectionString` → `'[REDACTED]'`).
3. `src/query-builders.js`, `src/store.js` — построители SQL-запросов и PostgreSQL-хранилище.

## Проверка

- `npm run release:files` — все обязательные релизные файлы присутствуют и заполнены.
- `npm run quality` — Prettier, ESLint, маркеры и покрытие (**56 / 56** тестов).
- `npm run test:db` — интеграционный тест на PostgreSQL 18.6 пройден.
- `npm run smoke` — live/ready/api smoke-проверка пройдена.
