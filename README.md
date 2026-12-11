# TaskFlow AI

A local-first task workspace built with Next.js, React, and TypeScript. Create tasks with priorities and dates, search by title/project/notes, filter projects, and move work through **To do**, **In progress**, and **Done**.

## Get started

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The first visit includes four example tasks. Edit or delete them from the task editor.

## Daily workflow

- **All tasks:** review or search through everything.
- **Today:** open tasks due today or overdue.
- **Upcoming:** open tasks with a future due date.
- **Completed:** reopen or edit finished work.
- **Focus plan:** pick 30, 60, or 90 minutes. The planner considers overdue tasks first, then today's tasks, future dates, and undated tasks. Within a group it considers priority, due date, current status, and estimate. It selects up to four tasks that fit, leaving oversized tasks out.

The planner is rule-based, not a generative AI service. Tasks are stored locally in the browser, with no account, external AI call, API key, or cross-device sync. Clearing site data removes local tasks.

## Checks

```sh
npm run lint
npx --no-install tsc --noEmit
npm run build
```
