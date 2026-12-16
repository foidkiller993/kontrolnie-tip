"use strict";

export function getTaskProgressSummary(totalTasks, completedTasks) {
  if (typeof totalTasks !== "number" || typeof completedTasks !== "number") {
    return "Ошибка: нужно передать числа.";
  }
  if (!Number.isInteger(totalTasks) || !Number.isInteger(completedTasks)) {
    return "Ошибка: числа задач должны быть целыми.";
  }
  if (totalTasks < 0 || totalTasks > 1000 || completedTasks < 0) {
    return "Ошибка: неверный диапазон задач (допускается от 0 до 1000).";
  }
  if (completedTasks > totalTasks) {
    return "Ошибка: выполнено больше задач, чем всего.";
  }
  if (totalTasks === 0 && completedTasks === 0) {
    return "Задач пока нет";
  }

  const remaining = totalTasks - completedTasks;
  const percent = ((completedTasks / totalTasks) * 100).toFixed(1);

  let status = "В работе";
  if (completedTasks === 0) {
    status = "Не начато";
  } else if (completedTasks === totalTasks) {
    status = "Завершено";
  }

  return (
    "Всего: " +
    totalTasks +
    ", выполнено: " +
    completedTasks +
    ", осталось: " +
    remaining +
    ", прогресс: " +
    percent +
    "%, статус: " +
    status
  );
}

console.log("(12, 5) ->", getTaskProgressSummary(12, 5));
console.log("(0, 0)  ->", getTaskProgressSummary(0, 0));
console.log("(5, 6)  ->", getTaskProgressSummary(5, 6));
