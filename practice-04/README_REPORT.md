# Отчёт по практической работе № 4

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Дата:** 14.12.2026  

## Цель работы

Реализовать клиентскую валидацию формы создания и редактирования задачи (`validateTaskDraft`), сохранение и восстановление списка задач через `localStorage` (`loadTasks`, `saveTasks`, `removeSavedTasks`) с версионированием схемы.

## Выполненные изменения

1. `src/form-validation.js` — написана простая функция `validateTaskDraft(draft, tasks, editingId)`:
   - проверяет положительный целый `id` и его уникальность при создании;
   - обрезает пробелы в `title` через `.trim()` и проверяет длину `1..100`;
   - проверяет допустимость приоритета (`low`, `medium`, `high`).
2. `src/task-storage.js` — написаны `isValidTaskList`, `loadTasks`, `saveTasks`, `removeSavedTasks` с проверкой `STORAGE_VERSION = 1` и перехватом ошибок JSON/`localStorage`.
3. `src/task-service.js`, `src/task-selectors.js` — переписаны простыми циклами `for`.

## Проверка

- `node checks/service.checks.js`: **35 / 35 OK**.
- `node checks/modules.checks.js`: **27 / 27 OK**.
- Проверка в браузере на `http://127.0.0.1:5504/`: добавление задачи `id = 20` и сохранение в `tip-js-practice-04:demo` после перезагрузки страницы.
