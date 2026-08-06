# CivilERP

A lightweight ERP for civil engineering and construction firms. Track clients,
projects, budgets, timelines and milestones from a single dashboard.

Built with **Next.js (App Router) + TypeScript**, **Prisma**, **SQLite** and
**Tailwind CSS**. No external database service is required — everything runs from
a local SQLite file, which makes the project easy to spin up in any environment.

## Features

- Dashboard with portfolio KPIs (project counts, active projects, clients,
  total portfolio value) and a recent-projects table.
- Projects: list, create (with client, status, budget, location, timeline) and a
  detail page with milestone progress.
- Clients: list and create organizations, with a per-client project count.
- REST API under `/api` backing every view.

## Tech stack

| Layer      | Choice                                  |
| ---------- | --------------------------------------- |
| Framework  | Next.js 15 (App Router), React 19       |
| Language   | TypeScript                              |
| Database   | SQLite via Prisma ORM                    |
| Styling    | Tailwind CSS                            |

## Getting started

Requires Node.js 20+.

```bash
# 1. Install dependencies
npm install

# 2. Generate the Prisma client, create the SQLite DB and seed demo data
npm run db:setup

# 3. Start the dev server
npm run dev
```

The app is served at http://localhost:3000.

### Useful scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the Next.js dev server                        |
| `npm run build`      | Production build                                    |
| `npm run lint`       | Run ESLint                                          |
| `npm run db:generate`| Generate the Prisma client                          |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`)          |
| `npm run db:seed`    | Seed demo clients, projects and milestones          |
| `npm run db:setup`   | Generate + migrate + seed in one step               |

## Data model

- **Client** — an organization that commissions projects.
- **Project** — a construction project belonging to a client, with a status,
  budget, location and timeline.
- **Milestone** — a checklist item belonging to a project.

The database URL is configured in `.env` (`DATABASE_URL="file:./dev.db"`).

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment:

- `install` installs dependencies, generates the Prisma client, applies
  migrations and seeds demo data.
- The `dev` terminal runs `npm run dev` on port 3000.
