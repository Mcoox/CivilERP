# CivilERP

A lightweight ERP for civil engineering and construction firms. Track clients,
projects, budgets, timelines and milestones from a single dashboard.

This repository ships **two** builds of the same product:

1. **Static build (`site/`)** — plain HTML/CSS/JS with data stored in the
   browser (`localStorage`). No server or database. Ideal for hosting on
   **Netlify**, GitHub Pages, or any static host. See
   [Static build for Netlify](#static-build-host-on-netlify).
2. **Full-stack app (repo root)** — **Next.js (App Router) + TypeScript**,
   **Prisma** and **PostgreSQL**, deployable to Vercel. See
   [Deploy online (Vercel)](#deploy-online-access-it-from-any-pc).

## Static build (host on Netlify)

The `site/` folder is a completely self-contained static site — open
`site/index.html` and it works. Data (clients, projects, milestones) is stored
in the visitor's browser via `localStorage` and seeded with demo data on first
visit, so there is no backend to run.

### Deploy to Netlify (connected to GitHub)

1. Push this repo to GitHub (already at `github.com/Mcoox/CivilERP`).
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an
   existing project** and pick this GitHub repository.
3. Netlify reads `netlify.toml`, which publishes the `site/` folder with no
   build step. Just click **Deploy**.

You'll get a public URL (e.g. `https://civilerp.netlify.app`) that opens on any
device. Every push to the connected branch redeploys automatically.

> Prefer drag-and-drop? On the Netlify dashboard choose **Deploy manually** and
> drop the `site` folder — that's the entire site.

### Run the static build locally

```bash
cd site
python3 -m http.server 8000   # then open http://localhost:8000
```

(Any static file server works — you can also just open `site/index.html`.)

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
| Database   | PostgreSQL via Prisma ORM               |
| Styling    | Tailwind CSS                            |

## Deploy online (access it from any PC)

The app is deployed by connecting this GitHub repository to **Vercel** and
attaching a hosted **PostgreSQL** database. Once deployed you get a public URL
you can open from any computer, and every push to GitHub redeploys automatically.

1. Push this repository to GitHub (already done — it lives at
   `github.com/Mcoox/CivilERP`).
2. Go to [vercel.com/new](https://vercel.com/new), sign in with GitHub, and
   **Import** the `CivilERP` repository. Vercel auto-detects Next.js.
3. Add a PostgreSQL database. The easiest path is Vercel's **Storage →
   Create Database → Postgres** (or add **Neon** / **Supabase** from the
   Marketplace). This automatically sets the `DATABASE_URL` environment variable
   on the project. If you bring your own database, add an environment variable
   named `DATABASE_URL` with your connection string (use the **pooled** string).
4. Click **Deploy**. On each build Vercel runs the `vercel-build` script, which
   generates the Prisma client, applies migrations (`prisma migrate deploy`),
   seeds demo data and builds the app.

When it finishes you'll have a URL like `https://civilerp.vercel.app` that works
from any browser on any device. Pushing new commits to the connected branch
triggers a new deployment automatically.

> Tip: if you prefer to deploy from the command line, install the Vercel CLI
> (`npm i -g vercel`), run `vercel link`, set `DATABASE_URL` with
> `vercel env add DATABASE_URL`, then `vercel --prod`.

## Getting started (local development)

Requires Node.js 20+ and PostgreSQL.

```bash
# 1. Install dependencies
npm install

# 2a. If you're inside the Cursor Cloud Agent VM (or any Debian/Ubuntu box),
#     provision a local Postgres and write a local .env automatically:
bash scripts/setup-db.sh

# 2b. Otherwise, copy the env template and point DATABASE_URL at your Postgres:
cp .env.example .env   # then edit DATABASE_URL

# 3. Generate the Prisma client, run migrations and seed demo data
npm run db:setup

# 4. Start the dev server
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

The database connection string is read from the `DATABASE_URL` environment
variable (see `.env.example`). It is never committed — `.env` is git-ignored.

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment:

- `install` installs dependencies, provisions a local PostgreSQL
  (`scripts/setup-db.sh`), generates the Prisma client, applies migrations and
  seeds demo data.
- `start` re-runs `scripts/setup-db.sh` so PostgreSQL is running on every boot.
- The `dev` terminal runs `npm run dev` on port 3000.
