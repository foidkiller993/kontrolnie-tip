# Практическая работа № 14 — Релиз, мониторинг и контейнеризация

**Студент:** Суслов Михаил Дмитриевич  
**Группа:** ЭФБО-12-25  
**Вариант:** 4  
**Версия:** `1.0.0`  

## Состав релизной сборки

- `src/health.js` — маршруты `GET /health/live` и `GET /health/ready` (с переходом в `503` при shutdown — вариант 4).
- `src/logger.js` — структурированное JSON-логирование с маскировкой секретов и `X-Request-Id`.
- `Dockerfile`, `compose.yaml`, `.dockerignore` — конфигурация контейнеризации.
- `.github/workflows/quality.yml` — CI-конвейер проверки качества и БД-тестов.

## Проверка

```bash
npm run release:files
npm run quality
npm run test:db
npm run smoke
```
