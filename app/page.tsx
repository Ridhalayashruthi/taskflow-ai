'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { dueLabel, focusPlan, initialTasks, inView, localDate, parseTasks, priorities, statuses, STORAGE_KEY, views, type Task, type View } from './task-model';

type IconName = 'check' | 'grid' | 'calendar' | 'clock' | 'circle' | 'plus' | 'search' | 'spark' | 'edit' | 'close' | 'lock' | 'arrow' | 'trash';

const paths: Record<IconName, ReactNode> = {
  check: <path d="m5 12 4 4L19 6" />,
  grid: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18m-12 0v11"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h6"/></>,
  clock: <><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></>,
  circle: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  search: <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/></>,
  spark: <><path d="M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2Z"/><path d="M20 16v5m-2.5-2.5h5"/></>,
  edit: <><path d="m15 5 4 4m-13 9 4-1L20 7l-4-4L6 13l-1 5Z"/><path d="M12 20h8"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  lock: <><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v2"/></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5"/>,
  trash: <><path d="M4 7h16m-10 4v6m4-6v6M9 7V4h6v3m3 0-1 13H7L6 7"/></>,
};

function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const viewIcons: Record<View, IconName> = { 'All tasks': 'grid', Today: 'calendar', Upcoming: 'clock', Completed: 'circle' };
const viewDescriptions: Record<View, string> = { 'All tasks': 'Everything on your plate, in one place.', Today: 'Open tasks due today or overdue.', Upcoming: 'Open tasks with a future due date.', Completed: 'Tasks you’ve checked off.' };
const emptyTask: Task = { id: '', title: '', project: '', notes: '', due: '', priority: 'Medium', status: 'To do', estimate: 25 };

function TaskEditor({ task, onSave, onDelete, onClose }: { task: Task; onSave: (task: Task) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = String(values.get('title')).trim();
    if (!title) { setError('Enter a task title.'); return; }
    const next: Task = { id: task.id || crypto.randomUUID(), title, project: String(values.get('project')).trim(), notes: String(values.get('notes')).trim(), due: String(values.get('due')), status: String(values.get('status')) as Task['status'], priority: String(values.get('priority')) as Task['priority'], estimate: Number(values.get('estimate')) };
    try { parseTasks(JSON.stringify([next])); } catch { setError('Check the date and estimate and try again.'); return; }
    onSave(next);
    dialog.current?.close();
  }
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="editor-title">
    <header className="editor-head"><div><p className="eyebrow">WORKSPACE</p><h2 id="editor-title">{task.id ? 'Edit task' : 'New task'}</h2></div><button type="button" className="icon-button" aria-label="Close task editor" onClick={() => dialog.current?.close()}><Icon name="close"/></button></header>
    <form className="editor-form" onSubmit={submit}>
      <label>Title <input required name="title" maxLength={100} defaultValue={task.title} placeholder="What needs doing?" /></label>
      <label>Project <input name="project" maxLength={40} defaultValue={task.project} placeholder="e.g. Website" /></label>
      <div className="editor-fields">
        <label>Due date <input type="date" name="due" defaultValue={task.due} max="9999-12-31" /></label>
        <label>Estimate (minutes) <input required type="number" name="estimate" min="5" max="480" defaultValue={task.estimate} /></label>
        <label>Priority <select name="priority" defaultValue={task.priority}>{priorities.map(priority => <option key={priority}>{priority}</option>)}</select></label>
        <label>Status <select name="status" defaultValue={task.status}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
      </div>
      <label>Notes <textarea name="notes" maxLength={500} rows={3} defaultValue={task.notes} placeholder="Add the next step or a little context" /></label>
      {error && <p role="alert" className="warning">{error}</p>}
      {confirmDelete && <div className="delete-confirm"><p>Delete this task? This can’t be undone.</p><button type="button" className="danger-button" onClick={() => { onDelete(task.id); dialog.current?.close(); }}>Confirm delete</button><button type="button" className="quiet-button" onClick={() => setConfirmDelete(false)}>Keep task</button></div>}
      <div className="editor-actions">
        {task.id && !confirmDelete && <button type="button" className="quiet-button delete-button" onClick={() => setConfirmDelete(true)}><Icon name="trash" size={16}/> Delete</button>}
        <button type="button" className="quiet-button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="primary" type="submit">{task.id ? 'Save task' : 'Create task'}<Icon name="arrow" size={17}/></button>
      </div>
    </form>
  </dialog>;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState<View>('All tasks');
  const [query, setQuery] = useState('');
  const [project, setProject] = useState('');
  const [budget, setBudget] = useState(60);
  const [editing, setEditing] = useState<Task | null>(null);
  useEffect(() => {
    let data: Task[] = [];
    let storageError = '';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      data = raw === null ? initialTasks() : parseTasks(raw);
    } catch { storageError = 'Could not load your saved workspace. Changes will still work in this session.'; }
    const timer = window.setTimeout(() => { setTasks(data); setError(storageError); setDate(localDate()); }, 0);
    const interval = window.setInterval(() => setDate(localDate()), 30_000);
    return () => { window.clearTimeout(timer); window.clearInterval(interval); };
  }, []);

  const today = date;
  const complete = tasks.filter(t => t.status === 'Done').length;
  const due = tasks.filter(t => inView(t, 'Today', today)).length;
  const inProgress = tasks.filter(t => t.status === 'In progress').length;
  const projects = [...new Set(tasks.map(t => t.project).filter(Boolean))].sort();
  const selectedProject = projects.includes(project) ? project : '';
  const term = query.trim().toLowerCase();
  const shown = tasks.filter(t => inView(t, view, today) && (!selectedProject || t.project === selectedProject) &&
    (!term || [t.title, t.project, t.notes].some(s => s.toLowerCase().includes(term))))
    .sort((a, b) => Number(a.status === 'Done') - Number(b.status === 'Done') ||
      (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31') ||
      priorities.indexOf(a.priority) - priorities.indexOf(b.priority));
  const plan = focusPlan(tasks, today, budget);
  const stats = [
    { label: 'Open tasks', value: tasks.length - complete, icon: 'grid' as const, color: 'violet', detail: 'In your workspace' },
    { label: 'Due by today', value: due, icon: 'calendar' as const, color: 'amber', detail: 'Includes overdue' },
    { label: 'In progress', value: inProgress, icon: 'clock' as const, color: 'blue', detail: 'Already started' },
    { label: 'Done', value: complete, icon: 'circle' as const, color: 'green', detail: 'Across all projects' },
  ];
  function persist(next: Task[], message: string) {
    setTasks(next);
    setNotice(message);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setError(''); }
    catch { setError('Browser storage is unavailable. Changes will be lost when this tab closes.'); }
  }
  function saveTask(task: Task) {
    const exists = tasks.some(t => t.id === task.id);
    if (!exists && tasks.length >= 1000) { setError('Workspace limit reached. Delete a task before adding another.'); return; }
    persist(exists ? tasks.map(t => t.id === task.id ? task : t) : [...tasks, task], exists ? 'Task saved.' : 'Task created.');
    if (!exists) { setView('All tasks'); setQuery(''); setProject(''); }
  }
  const dateLabel = today && new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(today + 'T00:00:00'));

  return <div className="workspace">
    <a className="skip-link" href="#workspace-main">Skip to dashboard</a>
    <aside className="sidebar" aria-label="Workspace navigation">
      <Link href="/" className="brand"><span className="logo"><Icon name="check" size={23}/></span><span>TaskFlow <small>AI</small><span className="brand-caption">YOUR WORKSPACE</span></span></Link>
      <section aria-label="Task views" className="views"><p className="eyebrow">WORKSPACE</p>
        {views.map(item => <button key={item} className="view-button" aria-pressed={view === item} onClick={() => setView(item)}>
          <Icon name={viewIcons[item]}/><span>{item}</span><span className="nav-count">{tasks.filter(t => inView(t, item, today)).length}</span>
        </button>)}
      </section>
      <div className="privacy"><Icon name="lock" size={18}/><div><strong>Private workspace</strong><p>Tasks are saved in this browser. No account or external AI service.</p></div></div>
    </aside>
    <main className="main" id="workspace-main">
      <div className="topbar"><div><p className="eyebrow"><span className="live-dot"/> PERSONAL WORKSPACE</p><p className="today-line">{dateLabel || 'Task dashboard'}</p></div><button className="primary" onClick={() => setEditing(emptyTask)} disabled={!date}><Icon name="plus" size={20}/> New task</button></div>
      <header className="hero"><div><p className="eyebrow">MAKE SPACE FOR WHAT MATTERS</p><h1>Plan a calmer workday.</h1><p>Organize what’s ahead, then turn a little free time into a practical focus plan.</p></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-sheet"><Icon name="check" size={24}/><i/><Icon name="check" size={24}/><i/><span/><i/></div><Icon name="spark" size={35}/></div></header>
      <div className="stat-grid" aria-label="Workspace totals">{stats.map(stat => <section className="stat" key={stat.label}><span className={'stat-icon ' + stat.color}><Icon name={stat.icon} size={18}/></span><p>{stat.label}</p><strong>{date ? stat.value : '–'}</strong><small>{stat.detail}</small></section>)}</div>
      {error && <p className="warning storage-error" role="alert">{error}</p>}
      <p className="sr-only" role="status">{notice}</p>
      <div className="content-grid">
        <section className="panel task-panel" aria-labelledby="tasks-title">
          <div className="panel-head"><div><h2 id="tasks-title">{view}</h2><p>{viewDescriptions[view]}</p></div><span className="count">{shown.length} {shown.length === 1 ? 'task' : 'tasks'}</span></div>
          <div className="filters">
            <label className="search"><span className="sr-only">Search tasks</span><Icon name="search" size={18}/><input type="search" placeholder="Search tasks…" value={query} onChange={e => setQuery(e.target.value)}/></label>
            <label><span className="sr-only">Filter by project</span><select value={selectedProject} onChange={e => setProject(e.target.value)}><option value="">All projects</option>{projects.map(p => <option key={p}>{p}</option>)}</select></label>
          </div>
          {!date ? <p className="empty" role="status">Loading your tasks…</p> : shown.length ? <ul className="tasks">{shown.map(task => <li className={'task-row ' + (task.status === 'Done' ? 'is-done' : '')} key={task.id}>
            <button type="button" className="task-check" aria-pressed={task.status === 'Done'} aria-label={task.status === 'Done' ? 'Reopen: ' + task.title : 'Complete: ' + task.title} onClick={() => persist(tasks.map(t => t.id === task.id ? { ...t, status: t.status === 'Done' ? 'To do' : 'Done' } : t), task.status === 'Done' ? 'Task reopened.' : 'Task completed.')}><Icon name="check" size={15}/></button>
            <div className="task-copy"><h3>{task.title}</h3><div className="task-meta">{task.project && <span>{task.project}</span>}<span>{task.estimate} min</span>{task.status === 'In progress' && <span className="doing">In progress</span>}</div></div>
            <div className="task-tags"><span className={'priority ' + task.priority.toLowerCase()}>{task.priority}</span>{task.due && <span className="due">{dueLabel(task.due, today, task.status === 'Done')}</span>}</div>
            <button type="button" className="icon-button edit-button" aria-label={'Edit: ' + task.title} onClick={() => setEditing(task)}><Icon name="edit" size={17}/></button>
          </li>)}</ul> : <div className="empty"><Icon name="grid" size={26}/><h3>{term || selectedProject ? 'No matching tasks' : 'Nothing here yet'}</h3><p>{term || selectedProject ? 'Try another search or project.' : 'Pick another view or add a new task.'}</p>{(term || selectedProject) && <button className="quiet-button" onClick={() => { setQuery(''); setProject(''); }}>Clear filters</button>}</div>}
          {tasks.some(t => t.id.startsWith('sample-')) && <p className="sample-note">Example tasks are included to help you get started. Edit or delete them anytime.</p>}
        </section>
        <section className="panel focus-panel" aria-labelledby="focus-title">
          <div className="planner-icon"><Icon name="spark" size={23}/></div>
          <p className="eyebrow">RULE-BASED PLANNER</p><h2 id="focus-title">Focus plan</h2>
          <p className="focus-intro">Pick a time budget to see which open tasks fit. Due dates and priority guide the order.</p>
          <fieldset><legend className="sr-only">Focus time</legend><div className="budgets">{[30,60,90].map(value => <label key={value}><input type="radio" checked={budget === value} name="budget" onChange={() => setBudget(value)}/><span>{value} min</span></label>)}</div></fieldset>
          <div className="plan-overview"><strong>{budget - plan.remaining} min planned</strong><span>{plan.remaining} min free</span></div>
          <progress value={budget - plan.remaining} max={budget} aria-label="Focus time planned"/>
          {plan.picks.length ? <ol className="plan-list">{plan.picks.map(t => <li key={t.id}><button onClick={() => setEditing(t)} title={t.title}><span>{t.title}</span><small>{t.estimate} min</small></button></li>)}</ol> : <p className="plan-empty">{!today ? 'Loading your plan…' : 'No open tasks fit this budget. Try more time or shorten an estimate.'}</p>}
          {plan.omitted > 0 && <p className="plan-note">{plan.omitted} more open {plan.omitted === 1 ? 'task' : 'tasks'} outside this plan.</p>}
        </section>
      </div>
      <footer className="footer"><span>TaskFlow AI</span><span>Local-first. No sign-in required.</span></footer>
    </main>
    {editing && <TaskEditor key={editing.id || 'new'} task={editing} onSave={saveTask} onDelete={id => persist(tasks.filter(t => t.id !== id), 'Task deleted.')} onClose={() => setEditing(null)}/>}
  </div>;
}
