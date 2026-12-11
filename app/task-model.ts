export type Status = 'To do' | 'In progress' | 'Done';
export type Priority = 'High' | 'Medium' | 'Low';
export type Task = { id: string; title: string; project: string; notes: string; due: string; status: Status; priority: Priority; estimate: number };
export type View = 'All tasks' | 'Today' | 'Upcoming' | 'Completed';
export const statuses: Status[] = ['To do', 'In progress', 'Done'];
export const priorities: Priority[] = ['High', 'Medium', 'Low'];
export const views: View[] = ['All tasks', 'Today', 'Upcoming', 'Completed'];
export const STORAGE_KEY = 'taskflow.workspace.v1';

export function localDate(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function dayOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDate(date);
}

export function initialTasks(): Task[] {
  return [
    { id: 'sample-1', title: 'Review the landing page', project: 'Website', notes: 'Check the mobile layout and the main call to action.', due: dayOffset(0), status: 'In progress', priority: 'High', estimate: 35 },
    { id: 'sample-2', title: 'Write this week’s priorities', project: 'Personal', notes: '', due: dayOffset(0), status: 'To do', priority: 'Medium', estimate: 20 },
    { id: 'sample-3', title: 'Outline the handoff notes', project: 'Website', notes: '', due: dayOffset(2), status: 'To do', priority: 'Medium', estimate: 45 },
    { id: 'sample-4', title: 'Set up the project workspace', project: 'Personal', notes: '', due: dayOffset(-1), status: 'Done', priority: 'Low', estimate: 15 },
  ];
}

export function parseTasks(raw: string): Task[] {
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || data.length > 1000) throw new Error('Invalid workspace');
  const ids = new Set<string>();
  return data.map((row: unknown) => {
    if (!row || typeof row !== 'object') throw new Error('Invalid task');
    const t = row as Task;
    if (typeof t.id !== 'string' || !t.id || ids.has(t.id) || typeof t.title !== 'string' || !t.title.trim() || t.title.length > 100 ||
      typeof t.project !== 'string' || t.project.length > 40 || typeof t.notes !== 'string' || t.notes.length > 500 ||
      typeof t.due !== 'string' || (t.due && !validDate(t.due)) ||
      !statuses.includes(t.status) || !priorities.includes(t.priority) || !Number.isInteger(t.estimate) ||
      t.estimate < 5 || t.estimate > 480) throw new Error('Invalid task');
    ids.add(t.id);
    return { id: t.id, title: t.title, project: t.project, notes: t.notes, due: t.due, status: t.status, priority: t.priority, estimate: t.estimate };
  });
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function inView(task: Task, view: View, today: string) {
  if (view === 'Completed') return task.status === 'Done';
  if (view === 'Today') return task.status !== 'Done' && !!task.due && task.due <= today;
  if (view === 'Upcoming') return task.status !== 'Done' && task.due > today;
  return true;
}

export function focusPlan(tasks: Task[], today: string, budget: number) {
  const urgency = (t: Task) => !t.due ? 3 : t.due < today ? 0 : t.due === today ? 1 : 2;
  const candidates = tasks.filter(t => t.status !== 'Done').sort((a, b) =>
    urgency(a) - urgency(b) || priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
    (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31') ||
    Number(b.status === 'In progress') - Number(a.status === 'In progress') || a.estimate - b.estimate);
  let remaining = budget;
  const picks: Task[] = [];
  for (const task of candidates) {
    if (task.estimate > remaining) continue;
    picks.push(task);
    remaining -= task.estimate;
    if (picks.length >= 4) break;
  }
  return { picks, remaining, omitted: candidates.length - picks.length };
}

export function dueLabel(due: string, today: string, completed = false) {
  if (!due) return 'No date';
  if (due === today) return 'Today';
  const format = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', ...(due.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }) });
  return (!completed && due < today ? 'Overdue · ' : '') + format.format(new Date(due + 'T00:00:00'));
}
