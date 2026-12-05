# Customer Support Platform

A responsive customer support workspace built with Next.js App Router, React, TypeScript, Material UI, Redux Toolkit, and separate CSS stylesheets. It includes a ticket inbox, customer records, ticket conversations, dashboard analytics, and reporting, all backed by local mock data and browser storage.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Dashboard metrics and charts update from the current ticket data.
- Search, status/priority/agent filters, saved ticket views, activity sorting, and pagination.
- Create, edit, and delete tickets, with validation and confirmation dialogs.
- Ticket conversations support agent replies, internal notes, status/priority changes, and reassignment.
- Customer profiles show contact information, related tickets, and activity.
- Reporting includes ticket trends, priority distribution, and agent performance.
- Redux Toolkit keeps changes in sync across pages; changes persist in `localStorage`.
- Material UI theme and controls are customized to match Helio, with larger, clearer type across the workspace.
- Responsive sidebar, tables, ticket views, and customer panels.

## Project structure

- `src/app` — App Router routes, root layout, and global stylesheet entry point.
- `src/components` — Shared shell, MUI providers/controls, badges, tables, dialogs, conversation, and profile components.
- `src/components/pages` — Dashboard, ticket inbox/details, customer, and reporting page views.
- `src/data` — Typed mock tickets, customers, and agents.
- `src/redux` — Workspace slice, typed store/hooks, provider, and localStorage persistence.
- `src/styles` — Separate layout, component, page, and typography stylesheets.
- `src/types` — Shared domain types.

## Scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build

The app does not require a backend. To reset browser data to the bundled sample data, clear the `helio-support-workspace-v1` localStorage entry for this site.
