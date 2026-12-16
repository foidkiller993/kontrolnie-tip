"use strict";

const totalInput = " 12 ";
const doneInput = "5";

function checkInputPair(totalStr, doneStr) {
  if (typeof totalStr !== "string" || typeof doneStr !== "string") {
    console.log("Ошибка: входные значения должны быть строками.");
    return;
  }

  const totalText = totalStr.trim();
  const doneText = doneStr.trim();

  if (totalText === "" || doneText === "") {
    console.log("Ошибка: передана пустая строка.");
    return;
  }

  const totalCount = Number(totalText);
  const doneCount = Number(doneText);

  if (!Number.isInteger(totalCount) || !Number.isInteger(doneCount)) {
    console.log("Ошибка: нужно ввести целые числа.");
    return;
  }

  if (totalCount < 0 || totalCount > 1000 || doneCount < 0 || doneCount > totalCount) {
    console.log("Ошибка: некорректное количество задач.");
    return;
  }

  if (totalCount === 0) {
    console.log("Задач пока нет");
    return;
  }

  const leftCount = totalCount - doneCount;
  const percent = ((doneCount / totalCount) * 100).toFixed(1);

  let state = "В работе";
  if (doneCount === 0) {
    state = "Не начато";
  } else if (doneCount === totalCount) {
    state = "Завершено";
  }

  console.log("Всего задач:", totalCount);
  console.log("Выполнено:", doneCount);
  console.log("Осталось:", leftCount);
  console.log("Прогресс:", percent + "%");
  console.log("Статус:", state);
}

checkInputPair(totalInput, doneInput);
