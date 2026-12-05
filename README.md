# Customer Support Platform

A modern and responsive Customer Support Platform developed to help support teams manage customer queries, track tickets, and handle customer communication from one place.

The application is built using Next.js, React, TypeScript, Material UI, and Redux Toolkit. It uses mock data and browser localStorage to manage and maintain application data.

## Getting Started

First, install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open your browser and visit:

[http://localhost:3000](http://localhost:3000)

## Main Features

- **Dashboard:** Displays ticket statistics, recent activities, and support performance.
- **Ticket Management:** Create, update, delete, and manage customer support tickets.
- **Ticket Inbox:** View all tickets with search, filters, sorting, and pagination.
- **Agent Assignment:** Assign tickets to support agents and update assignments whenever required.
- **Ticket Conversations:** View customer messages, send replies, and add internal notes.
- **Customer Management:** View customer details, contact information, previous tickets, and recent activities.
- **Reports:** Check ticket trends, priority distribution, and agent performance.
- **State Management:** Redux Toolkit keeps application data synchronized across different pages.
- **Data Persistence:** Changes are saved in browser localStorage.
- **Responsive Design:** Works across desktop, tablet, and mobile devices.

## Technologies Used

- Next.js (App Router)
- React.js
- TypeScript
- Material UI (MUI)
- Redux Toolkit
- CSS
- Browser localStorage

## Project Structure

```text
src/
├── app/              # Application routes and layout
├── components/       # Reusable UI components
│   └── pages/        # Dashboard, tickets, customers and reports
├── data/             # Sample tickets, customers and agents
├── redux/            # Redux store and state management
├── styles/           # Separate CSS stylesheets
└── types/            # TypeScript interfaces and types
```

## Available Scripts

```bash
npm run dev
npm run lint
npm run build
```

- `npm run dev` – Runs the application locally.
- `npm run lint` – Checks the code for linting issues.
- `npm run build` – Creates the production build.

## Data Storage

This project currently uses sample data instead of a backend API. Application changes are stored in the browser's localStorage.

To restore the original sample data, clear the following localStorage entry:

```text
helio-support-workspace-v1
```

## Project Goal

The main goal of this project is ae

to build a simple and user-friendly support management system where agents can handle customer requests, manage ticket assignments, communicate with customers, and monitor support activities efficiently.
