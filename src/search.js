// Search by title, shared by the task list and the archive view.
export function matchesTitle(task, query) {
  const term = query.trim();
  return !term || task.title.toLowerCase().includes(term.toLowerCase());
}
