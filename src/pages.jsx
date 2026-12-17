// The screens beyond the task list: task detail, archive, settings and billing.
import React, { useState } from 'react';
import Header from './Header.jsx';
import { Link, navigate } from './router.jsx';
import { loadPrefs, loadTasks, savePrefs, saveTasks } from './store.js';

const PRIORITIES = ['high', 'medium', 'low'];
const label = (p) => p[0].toUpperCase() + p.slice(1);

function Page({ user, onSignOut, crumbs, children }) {
  return (
    <main className="app">
      <Header user={user} onSignOut={onSignOut} />
      {crumbs && <p className="crumbs">{crumbs}</p>}
      {children}
    </main>
  );
}

export function TaskDetail({ id, ...shell }) {
  const [tasks, setTasks] = useState(loadTasks);
  const task = tasks.find((t) => String(t.id) === id);
  const [title, setTitle] = useState(task ? task.title : '');
  const [priority, setPriority] = useState(task ? task.priority : 'medium');
  const [due, setDue] = useState((task && task.due) || '');
  const [saved, setSaved] = useState(false);
  const edit = (set) => (e) => { set(e.target.value); setSaved(false); };

  if (!task) {
    return (
      <Page {...shell} crumbs={<><Link to="/">Tasks</Link> / Not found</>}>
        <section className="panel">
          <h1>Task not found</h1>
          <p className="sub">It may have been deleted.</p>
          <p><Link to="/">Back to tasks</Link></p>
        </section>
      </Page>
    );
  }

  const save = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next = tasks.map((t) => (t.id === task.id ? { ...t, title: title.trim(), priority, due } : t));
    saveTasks(next);
    setTasks(next);
    setSaved(true);
  };
  const remove = () => {
    saveTasks(tasks.filter((t) => t.id !== task.id));
    navigate('/');
  };

  return (
    <Page {...shell} crumbs={<><Link to="/">Tasks</Link> / {task.title}</>}>
      <form className="panel detail" onSubmit={save} aria-label="Edit task">
        <h1>{task.title}</h1>
        <p className="sub">{task.done ? 'Completed' : 'Open'}{task.archived ? ' · archived' : ''}</p>
        <label>Title<input value={title} onChange={edit(setTitle)} required /></label>
        <label>Priority
          <select value={priority} onChange={edit(setPriority)}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
          </select>
        </label>
        <label>Due date<input type="date" value={due} onChange={edit(setDue)} /></label>
        {saved && <p className="saved" role="status">Saved.</p>}
        <div className="actions">
          <button type="submit">Save</button>
          <button type="button" className="danger" onClick={remove}>Delete</button>
        </div>
      </form>
    </Page>
  );
}

export function Archive(shell) {
  const [tasks, setTasks] = useState(loadTasks);
  const archived = tasks.filter((t) => t.archived);
  const restore = (id) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, archived: false } : t));
    saveTasks(next);
    setTasks(next);
  };
  return (
    <Page {...shell}>
      <section className="panel">
        <h1>Archive</h1>
        <p className="sub">Archived tasks stay here until you restore them.</p>
        <ul className="tasks" aria-label="Archived tasks">
          {archived.map((t) => (
            <li key={t.id}>
              <Link className="title grow" to={`/tasks/${t.id}`}>{t.title}</Link>
              <span className={`prio ${t.priority}`}>{t.priority}</span>
              <button className="ghost" onClick={() => restore(t.id)}>Restore</button>
            </li>
          ))}
          {archived.length === 0 && <li className="empty">Nothing archived yet.</li>}
        </ul>
      </section>
    </Page>
  );
}

export function Settings(shell) {
  const { user } = shell;
  const [prefs, setPrefs] = useState(loadPrefs);
  const set = (key, value) => setPrefs(savePrefs({ ...prefs, [key]: value }));
  return (
    <Page {...shell}>
      <section className="panel">
        <h1>Settings</h1>
        <ul className="rows">
          <li>
            <div>
              <div className="row-title">Personal info</div>
              <div className="row-sub">{user.name} · {user.email}</div>
            </div>
          </li>
          <li>
            <Link className="row-link" to="/settings/billing">
              <div>
                <div className="row-title">Payment methods</div>
                <div className="row-sub">Visa ending 4242 · plan and invoices</div>
              </div>
              <span className="chevron" aria-hidden="true">›</span>
            </Link>
          </li>
          <li>
            <div>
              <div className="row-title" id="notifications-label">Notifications</div>
              <div className="row-sub">Email me the day before a task is due</div>
            </div>
            <button type="button" role="switch" className="switch" aria-checked={prefs.notifications}
              aria-labelledby="notifications-label" onClick={() => set('notifications', !prefs.notifications)} />
          </li>
          <li>
            <label className="row-title" htmlFor="appearance">Appearance</label>
            <select id="appearance" value={prefs.appearance} onChange={(e) => set('appearance', e.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </li>
          <li>
            <div>
              <label className="row-title" htmlFor="language">Language</label>
              <div className="row-sub">Used for reminder emails</div>
            </div>
            <select id="language" value={prefs.language} onChange={(e) => set('language', e.target.value)}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
              <option value="fr">Français</option>
            </select>
          </li>
        </ul>
      </section>
    </Page>
  );
}

const INVOICES = [
  { no: 'NT-2026-012', date: '1 Dec 2026', amount: '$24.00' },
  { no: 'NT-2026-011', date: '1 Nov 2026', amount: '$24.00' },
  { no: 'NT-2026-010', date: '1 Oct 2026', amount: '$16.00' },
];

export function Billing(shell) {
  return (
    <Page {...shell} crumbs={<><Link to="/settings">Settings</Link> / Billing</>}>
      <section className="panel">
        <h1>Billing</h1>
        <ul className="rows">
          <li>
            <div>
              <div className="row-title">Team plan</div>
              <div className="row-sub">$8 per member a month · 3 members</div>
            </div>
            <div className="amount">$24.00 / month</div>
          </li>
          <li>
            <div>
              <div className="row-title">Next invoice</div>
              <div className="row-sub">1 Jan 2027, charged to Visa ending 4242</div>
            </div>
            <div className="amount">$24.00</div>
          </li>
        </ul>
        <h2>Invoices</h2>
        <table className="invoices">
          <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {INVOICES.map((i) => (
              <tr key={i.no}><td>{i.no}</td><td>{i.date}</td><td>{i.amount}</td><td>Paid</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </Page>
  );
}

export function NotFound(shell) {
  return (
    <Page {...shell}>
      <section className="panel">
        <h1>Page not found</h1>
        <p><Link to="/">Back to tasks</Link></p>
      </section>
    </Page>
  );
}
