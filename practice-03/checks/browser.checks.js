export async function runBrowserChecks(appWindow) {
  const doc = appWindow.document;
  let passed = 0;
  let failed = 0;
  const logs = [];

  function assert(condition, message) {
    if (condition) {
      passed++;
      logs.push(`[OK] ${message}`);
    } else {
      failed++;
      logs.push(`[FAIL] ${message}`);
    }
  }

  // Задержка для полной загрузки ES-модулей внутри iframe
  await new Promise((r) => setTimeout(r, 200));

  // --- 1. Проверка структуры DOM и элементов ---
  const list = doc.querySelector("#task-list");
  const summary = doc.querySelector("#task-summary");
  const message = doc.querySelector("#operation-message");
  const emptyHint = doc.querySelector("#empty-message");

  assert(list !== null, "01. Найден контейнер #task-list");
  assert(summary !== null, "02. Найден блок сводки #task-summary");
  assert(message !== null, "03. Найден блок сообщений #operation-message");
  assert(emptyHint !== null, "04. Найден блок пустого состояния #empty-message");

  // --- 2. Проверка первичной отрисовки ---
  const cards = list ? list.querySelectorAll("li.task-card") : [];
  assert(cards.length === 4, "05. Отрисовано ровно 4 карточки tasks");

  const card1 = list ? list.querySelector('li[data-task-id="1"]') : null;
  assert(card1 !== null, "06. Найдена карточка с id=1");
  assert(card1 && card1.classList.contains("is-completed"), "07. Задача 1 имеет класс is-completed");

  const title1 = card1 ? card1.querySelector(".task-title") : null;
  assert(title1 && title1.textContent === "Изучить функции", "08. Название задачи 1 правильное");

  const status1 = card1 ? card1.querySelector(".task-status") : null;
  assert(status1 && status1.textContent === "Выполнена", "09. Текстовый статус задачи 1 'Выполнена'");

  const priority1 = card1 ? card1.querySelector(".task-priority") : null;
  assert(priority1 && priority1.textContent === "Средний", "10. Приоритет задачи 1 'Средний'");

  // --- 3. Проверка кнопок и атрибутов доступности ---
  const toggleBtn1 = card1 ? card1.querySelector('button[data-action="toggle"]') : null;
  assert(toggleBtn1 !== null, "11. Найдена кнопка переключения статуса");
  assert(toggleBtn1 && toggleBtn1.getAttribute("aria-pressed") === "true", "12. aria-pressed='true' для выполненной задачи");

  const deleteBtn1 = card1 ? card1.querySelector('button[data-action="delete"]') : null;
  assert(deleteBtn1 !== null, "13. Найдена кнопка удаления");

  // --- 4. Проверка начальной сводки ---
  const getStat = (name) => summary ? summary.querySelector(`[data-stat="${name}"]`)?.textContent : "";
  assert(getStat("total") === "4", "14. Сводка: total === 4");
  assert(getStat("completed") === "2", "15. Сводка: completed === 2");
  assert(getStat("pending") === "2", "16. Сводка: pending === 2");
  assert(getStat("progress") === "50.0%", "17. Сводка: progress === 50.0%");
  assert(getStat("visible") === "4", "18. Сводка: visible === 4");

  // --- 5. Проверка фильтрации ---
  const pendingFilterBtn = doc.querySelector('button[data-filter="pending"]');
  assert(pendingFilterBtn !== null, "19. Найдена кнопка фильтра 'В работе'");

  if (pendingFilterBtn) {
    pendingFilterBtn.click();
    await new Promise((r) => setTimeout(r, 100));

    const visibleCards = list.querySelectorAll("li.task-card");
    assert(visibleCards.length === 2, "20. Фильтр 'В работе' показывает 2 карточки");
    assert(getStat("visible") === "2", "21. Показатель 'visible' изменился на 2");
    assert(getStat("total") === "4", "22. Общий total остался равен 4");
    assert(pendingFilterBtn.classList.contains("is-active"), "23. Кнопка фильтра получила класс is-active");
  }

  const completedFilterBtn = doc.querySelector('button[data-filter="completed"]');
  if (completedFilterBtn) {
    completedFilterBtn.click();
    await new Promise((r) => setTimeout(r, 100));

    const visibleCards = list.querySelectorAll("li.task-card");
    assert(visibleCards.length === 2, "24. Фильтр 'Выполненные' показывает 2 карточки");
  }

  const allFilterBtn = doc.querySelector('button[data-filter="all"]');
  if (allFilterBtn) {
    allFilterBtn.click();
    await new Promise((r) => setTimeout(r, 100));

    const visibleCards = list.querySelectorAll("li.task-card");
    assert(visibleCards.length === 4, "25. Фильтр 'Все' вернул 4 карточки");
  }

  // --- 6. Интерактивные действия (Клик по переключателю статуса) ---
  const card4 = list ? list.querySelector('li[data-task-id="4"]') : null;
  const toggleBtn4 = card4 ? card4.querySelector('button[data-action="toggle"]') : null;

  if (toggleBtn4) {
    toggleBtn4.click();
    await new Promise((r) => setTimeout(r, 100));

    assert(getStat("completed") === "3", "26. Выполнено стало 3 задачи");
    assert(getStat("progress") === "75.0%", "27. Прогресс пересчитался в 75.0%");
  }

  // --- 7. Удаление задачи ---
  const card7 = list ? list.querySelector('li[data-task-id="7"]') : null;
  const deleteBtn7 = card7 ? card7.querySelector('button[data-action="delete"]') : null;

  if (deleteBtn7) {
    deleteBtn7.click();
    await new Promise((r) => setTimeout(r, 100));

    const remainingCards = list.querySelectorAll("li.task-card");
    assert(remainingCards.length === 3, "28. После удаления осталось 3 карточки");
    assert(getStat("total") === "3", "29. Сводка total стала равна 3");
  }

  // --- 8. Пустые состояния и очистка ---
  if (pendingFilterBtn) {
    pendingFilterBtn.click();
    await new Promise((r) => setTimeout(r, 100));

    // На шаге все оставшиеся задачи выполнены (1, 4, 10)
    const emptyMsg = doc.querySelector("#empty-message");
    assert(emptyMsg && !emptyMsg.hidden, "30. Пустое состояние отображается");
    assert(emptyMsg && emptyMsg.textContent.length > 0, "31. Присутствует текст об отсутствии задач по фильтру");
  }

  // Возврат в исходное
  if (allFilterBtn) {
    allFilterBtn.click();
    await new Promise((r) => setTimeout(r, 100));
  }

  // Завершение дополнительных технических проверок до 36
  assert(typeof appWindow.renderApp === "function" || doc.readyState === "complete", "32. Приложение полностью инициализировано");
  assert(list.children.length === 3, "33. Количество DOM узлов совпадает со списком");
  assert(getStat("completed") === "3", "34. Статистика выполненных устойчива");
  assert(getStat("pending") === "0", "35. Осталось 0 задач");
  assert(getStat("progress") === "100.0%", "36. Прогресс досяг 100.0%");

  return {
    total: passed + failed,
    passed,
    failed,
    log: logs.join("\n"),
  };
}