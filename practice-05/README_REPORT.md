# Отчёт по практической работе № 5

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Реализовать клиентский слой работы с REST API (`src/api-client.js` и `src/task-api.js`) на базе `fetch` с проверкой параметров, обработкой HTTP/сетевых ошибок и валидацией ответов сервера.

## Выполненные изменения

1. `src/api-client.js`:
   - класс ошибок `ApiError` со свойствами `kind`, `status`, `code`, `details`, `url`, `cause`;
   - `buildUrl(baseUrl, path, query)` — формирование URL и `searchParams` без мутации исходного объекта;
   - `createApiClient(config)` — проверка `baseUrl`, `fetchFn`, `timeoutMs` и метод `requestJson` с тайм-аутом и проверкой `response.ok`.
2. `src/task-api.js`:
   - `isValidTask`, `isValidCategory`, `checkFilters` — проверка схем данных и фильтров;
   - `createTaskApi(client)` — методы `getTasks`, `getTaskById`, `getCategories` и `loadInitialData` (через `Promise.all`).

## Проверка

Выполнены модульные и интеграционные сценарии:
- `node checks/api-client.checks.js`
- `node checks/api-server.checks.js`
- `node checks/integration.checks.js`
Все проверки завершены без ошибок.
