import React from 'react';
import { Link, usePath } from './router.jsx';

const NAV = [
  { to: '/', label: 'Tasks', match: (p) => p === '/' || p.startsWith('/tasks/') },
  { to: '/archive', label: 'Archive', match: (p) => p === '/archive' },
  { to: '/settings', label: 'Settings', match: (p) => p.startsWith('/settings') },
];

export default function Header({ user, onSignOut }) {
  const path = usePath();
  return (
    <header>
      <div className="left">
        <div className="brand"><span className="logo">◆</span> Ninja Tasks</div>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} aria-current={n.match(path) ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
      </div>
      <div className="who">{user.name} <button className="ghost" onClick={onSignOut}>Sign out</button></div>
    </header>
  );
}
