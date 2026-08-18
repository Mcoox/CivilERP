# Phambuka GAS — LPG ERP

A lightweight ERP for **Phambuka GAS**, an LPG (liquefied petroleum gas) supplier.
It manages customers, billing (quotes & invoices), HR, stock control, order
logging and delivery scheduling — all from a clean blue‑and‑white dashboard with
a dark/light mode toggle.

It is a **static site** (plain HTML, CSS and JavaScript). All data lives in the
browser via `localStorage`, seeded with demo data on first load, so there is no
server or database to run. Just open it — or host it on **Netlify**.

## Features

| Module | What it does |
| ------ | ------------ |
| **Dashboard** | KPIs (customers, paid revenue, outstanding, pending deliveries), recent orders, low‑stock and upcoming deliveries |
| **Customers** | Accounts (residential / commercial / industrial) with per‑customer orders & invoices |
| **Quotes** | Create quotations with line items + VAT, then **convert a quote to an invoice** |
| **Invoices** | Create invoices, track Unpaid / Paid / Overdue, **mark paid** |
| **Orders** | Log customer orders; logging an order draws items down from stock |
| **Deliveries** | Schedule deliveries, assign drivers & vehicles, track status |
| **Stock Control** | Products (cylinder sizes, refills, bulk, accessories), stock levels, reorder alerts, receive/issue stock |
| **HR & Staff** | Employees, departments, payroll total, employment status |

- **Theme:** blue & white with a **dark/light toggle** (top‑right); the choice is
  remembered in `localStorage`.
- Prices in South African Rand (ZAR) with **15% VAT**.

## Run it locally

It's just static files — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000    # then open http://localhost:8000
```

## Host it on Netlify

**Option A — connect GitHub (auto‑deploys on every push)**
1. Push this repo to GitHub.
2. At [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → pick this repository.
3. Netlify reads `netlify.toml` (publish = repo root, no build) and deploys. Click **Deploy**.

**Option B — drag & drop**
On the Netlify dashboard choose **Deploy manually** and drop this project folder.

You'll get a public URL that works from any device.

## Project structure

```
index.html            Page shell: sidebar, topbar, theme toggle
assets/
  styles.css          Blue/white theme + dark-mode variables
  store.js            localStorage data layer, seed data, formatting, theme
  app.js              Router + all module views, forms, billing logic
netlify.toml          Static publish config (no build step)
```

## Notes

- Data is stored **per browser** (each device keeps its own copy). To reset the
  demo data, clear the site's `localStorage`.
- Because everything runs in the browser, this is ideal for demos and single‑user
  use. A shared multi‑user deployment would need a backend/database.
