export function getVisibleTasks(tasks, filter = "all") {
  const result = [];
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    if (filter === "pending" && !task.completed) {
      result.push(task);
    } else if (filter === "completed" && task.completed) {
      result.push(task);
    } else if (filter !== "pending" && filter !== "completed") {
      result.push(task);
    }
  }
  return result;
}
