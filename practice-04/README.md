# Практическая работа № 4 — Формы, валидация и localStorage

**Студент:** Суслов Михаил Дмитриевич, группа ЭФБО-12-25, вариант 4.

## Модули

- `src/form-validation.js` — валидация и нормализация полей формы (`validateTaskDraft`).
- `src/task-storage.js` — чтение, запись и валидация схемы в `localStorage` (`STORAGE_VERSION = 1`).
- `src/task-service.js` — чистые функции операций со списком задач, включая `updateTask`.

## Запуск и проверки

```bash
node checks/service.checks.js
node checks/modules.checks.js
npm start
```
