import Header from './Header.jsx';
import { Archive, Billing, NotFound, Settings, TaskDetail } from './pages.jsx';
import { Link, usePath } from './router.jsx';
import React, { useEffect, useMemo, useState } from 'react';
import { isOn } from './flags.js';
import { currentUser, loadTasks, saveTasks, signIn, signOut } from './store.js';

const PRIORITIES = ['high', 'medium', 'low'];

const TITLES = { '/archive': 'Archive', '/settings': 'Settings', '/settings/billing': 'Billing' };

export default function App() {
  const [user, setUser] = useState(currentUser());
  const path = usePath();
  useEffect(() => {
    const name = path.startsWith('/tasks/') ? 'Task' : TITLES[path];
    document.title = name ? `${name} · Ninja Tasks` : 'Ninja Tasks';
  }, [path]);
  if (!user) return <Login onIn={setUser} />;
  const shell = { user, onSignOut: () => { signOut(); setUser(null); } };
  return <React.Fragment key={path}>{screen(path, shell)}</React.Fragment>;
}

function screen(path, shell) {
  const task = path.match(/^\/tasks\/([^/]+)$/);
  if (path === '/') return <Tasks {...shell} />;
  if (task) return <TaskDetail {...shell} id={task[1]} />;
  if (path === '/archive') return <Archive {...shell} />;
  if (path === '/settings') return <Settings {...shell} />;
  if (path === '/settings/billing') return <Billing {...shell} />;
  return <NotFound {...shell} />;
}

function Login({ onIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const u = signIn(email, password);
    if (u) onIn(u); else setError('That email and password do not match an account.');
  };
  return (
    <main className="login">
      <form onSubmit={submit} className="login-card" aria-label="Sign in">
        <div className="brand"><span className="logo">◆</span> Ninja Tasks</div>
        <h1>Sign in</h1>
        <label>Email<input type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}

function Tasks({ user, onSignOut }) {
  const [tasks, setTasks] = useState(loadTasks);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [query, setQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  useEffect(() => saveTasks(tasks), [tasks]);

  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((t) => [...t, { id: Date.now(), title: title.trim(), priority, done: false, archived: false }]);
    setTitle('');
  };
  const toggle = (id) => setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const archiveCompleted = () => setTasks((t) => t.map((x) => (x.done ? { ...x, archived: true } : x)));

  // Search by title. Seeded bug for the demo: it compares as typed, so case matters.
  const term = query.trim();
  const visible = useMemo(() => tasks
    .filter((t) => showArchived || !t.archived)
    .filter((t) => !term || t.title.toLowerCase().includes(term.toLowerCase())), [tasks, term, showArchived]);
  const open = tasks.filter((t) => !t.done && !t.archived).length;

  return (
    <main className="app">
      <Header user={user} onSignOut={onSignOut} />
      <section className="panel">
        <form className="add" onSubmit={add} aria-label="Add a task">
          <input aria-label="Task title" placeholder="What needs doing?" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
          <button type="submit">Add task</button>
        </form>
        <div className="toolbar">
          <input type="search" aria-label="Search tasks" placeholder="Search tasks by title" value={query} onChange={(e) => setQuery(e.target.value)} />
          <span className="count" data-testid="open-count">{open} open</span>
          {isOn('bulk-archive') && <button className="ghost" onClick={archiveCompleted}>Archive completed</button>}
          <label className="check"><input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived</label>
        </div>
        <ul className="tasks" aria-label="Tasks">
          {visible.map((t) => (
            <li key={t.id} className={`${t.done ? 'done' : ''} ${t.archived ? 'archived' : ''}`}>
              <label><input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} aria-label={`Complete ${t.title}`} /> <span className="title">{t.title}</span></label>
              <span className={`prio ${t.priority}`}>{t.priority}</span>
              {t.archived && <span className="tag">archived</span>}
              <Link className="open" to={`/tasks/${t.id}`} aria-label={`Open ${t.title}`}>Open</Link>
            </li>
          ))}
          {visible.length === 0 && <li className="empty">{term ? `No tasks match "${term}".` : 'No tasks yet.'}</li>}
        </ul>
      </section>
    </main>
  );
}
