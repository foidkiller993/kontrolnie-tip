document.addEventListener("DOMContentLoaded", () => {
  console.log("Эксперимент 1: Нахождение отсутствующего элемента");
  const missingElement = document.querySelector("#missing-element");
  const emptyList = document.querySelectorAll(".non-existent-class");

  console.log("querySelector для несуществующего ID:", missingElement);
  console.log("querySelectorAll для несуществующего класса:", emptyList);
  console.log("Длина пустого NodeList:", emptyList.length);

  try {
    console.log(missingElement.textContent);
  } catch (err) {
    console.warn("Ожидаемая ошибка при обращении к null:", err.message);
  }

  console.log("\nЭксперимент 2: Чтение dataset.taskId");
  const datasetBtn = document.querySelector("#exp-button") || document.querySelector("button[data-task-id]");
  if (datasetBtn) {
    const rawId = datasetBtn.dataset.taskId;
    console.log("Значение dataset.taskId:", rawId);
    console.log("Тип до преобразования:", typeof rawId);
    console.log("Значение после Number():", Number(rawId));
    console.log("Тип после преобразования:", typeof Number(rawId));
  } else {
    console.log("Кнопка с data-task-id не найдена на странице");
  }
  console.log("\nЭксперимент 3: Динамическое добавление элементов");
  const list = document.querySelector("#exp-list") || document.querySelector("ul");
  const addBtn = document.querySelector("#add-item-btn") || document.querySelectorAll("button")[1];

  if (list) {
    const initialItems = document.querySelectorAll("ul li");
    console.log("Длина сохраненной коллекции (initialItems):", initialItems.length);

    if (addBtn) {
      addBtn.click();
      addBtn.click();
    }

    const updatedItems = document.querySelectorAll("ul li");
    console.log("Длина initialItems после добавления элементов:", initialItems.length);
    console.log("Длина нового querySelectorAll:", updatedItems.length);
  }
  console.log("\nЭксперимент 4: textContent против HTML");
  const title = document.querySelector("#exp-title") || document.querySelector("h1, h2, h3");
  if (title) {
    const rawStr = "<strong>Проверить пример</strong>";
    title.textContent = rawStr;
    console.log("Вывод строки в textContent:", title.textContent);
    console.log("HTML-теги не созданы, выведена исходная строка с тегами");
  }
  console.log("\nЭксперимент 5: Фазы событий, target и currentTarget");
  const innerText = document.querySelector("#exp-inner-btn span") || document.querySelector("button span") || document.querySelector("button");
  
  if (innerText) {
    const clickEvent = new MouseEvent("click", { bubbles: true, cancelable: true });
    
    document.body.addEventListener("click", (e) => {
      console.log("Всплытие на document.body:");
      console.log("  target:", e.target);
      console.log("  currentTarget:", e.currentTarget);
      console.log("  eventPhase:", e.eventPhase);
    }, { once: true });

    innerText.dispatchEvent(clickEvent);
  }
});