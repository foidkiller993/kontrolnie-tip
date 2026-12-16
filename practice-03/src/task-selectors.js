export function getVisibleTasks(tasks, filter = "all") {
  const list = [];
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    if (filter === "pending" && !task.completed) {
      list.push(task);
    } else if (filter === "completed" && task.completed) {
      list.push(task);
    } else if (filter !== "pending" && filter !== "completed") {
      list.push(task);
    }
  }
  return list;
}
