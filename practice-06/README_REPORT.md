# Отчёт по практической работе № 6

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Расширить клиент REST API для операций записи (`POST`, `PATCH`, `DELETE`, сброс демо-данных) и объединить его с контроллером и браузерным интерфейсом списка задач.

## Выполненные изменения

1. `src/api-client.js` — добавлена поддержка методов `POST`, `PATCH`, `DELETE` и сериализация JSON-тела.
2. `src/task-api.js` — добавлены методы `createTask`, `updateTask`, `setTaskCompleted`, `deleteTask`, `resetDemoData`.
3. `src/form-validation.js` — простая валидация черновика задачи с проверкой существующей категории.
4. `src/app-controller.js` — контроллер `createAppController({ api, view })` с отменой устаревших запросов (`AbortController`) и циклом `runMutation` с обновлением списка после изменений.

## Проверка

- `node checks/modules.checks.js` — без ошибок.
- `node checks/api-server.checks.js` — без ошибок.
- `node checks/integration.checks.js` — без ошибок.
- Проверка в браузере через `tools/start.mjs`: фильтр `completed=false` и отметка задачи `id = 4` через `PATCH /api/tasks/4`.
