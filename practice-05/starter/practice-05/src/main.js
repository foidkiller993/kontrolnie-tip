import { createApiClient } from "./api-client.js";
import { createTaskApi } from "./task-api.js";
import { variantFilters, variantNumber } from "./variant.js";

const apiUrl = process.env.API_URL || "http://127.0.0.1:5505/api";

async function run() {
  console.log(`Запуск клиента для варианта ${variantNumber}`);
  console.log(`Базовый URL: ${apiUrl}`);

  const client = createApiClient({ baseUrl: apiUrl });
  const api = createTaskApi(client);

  try {
    const health = await client.requestJson("/health");
    console.log("Состояние сервера:", health);

    console.log("Применяемые фильтры:", variantFilters);
    const initialData = await api.loadInitialData(variantFilters);
    
    console.log(`Всего загружено задач: ${initialData.tasks.length}`);
    console.log("ID полученных задач:", initialData.tasks.map(t => t.id));
    console.log(`Всего категорий: ${initialData.categories.length}`);

    try {
      await api.getTaskById(999);
    } catch (err) {
      console.log("Ожидаемая ошибка при запросе несуществующей задачи:", err.message, `(kind: ${err.kind})`);
    }

  } catch (err) {
    console.error("Произошла ошибка при выполнении сценария:", err.message, err);
  }
}

run();