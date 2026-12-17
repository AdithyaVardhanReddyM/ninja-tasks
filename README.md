# Ninja Tasks — the app TestNinja tests in development and demos

A small task list with a login, used as the "app under test" for TestNinja's seeded tickets.

| Ticket | Behaviour | Expected TestNinja result |
|---|---|---|
| Add tasks with a priority | Works | Passed |
| Search tasks by title | **Seeded bug:** search is case-sensitive | Failed |
| Bulk-archive completed tasks | Behind the `bulk-archive` flag, which is off | Could not verify (feature flag off) |

Screens, each at its own address (Vercel rewrites every path to `index.html`):

| Address | Screen |
|---|---|
| `/` | Task list: add, complete, search |
| `/tasks/:id` | Task detail: title, priority, due date, Save, Delete |
| `/archive` | Archived tasks, with Restore |
| `/settings` | Personal info, Payment methods, Notifications, Appearance, Language |
| `/settings/billing` | Plan, next invoice, invoices |

Test account (fixture, not a secret): `reviewer@ninjatasks.test` / `shuriken-42`.
Flags: `src/flags.js`. Data lives in the browser (localStorage), so every visitor starts with the
same seeded tasks; `?reset=1` restores them.

```bash
npm install && npm run dev
```

This copy lives on GitHub and is deployed by Vercel, for trying TestNinja on GitHub pull requests.
