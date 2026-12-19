# Partio

An installable, offline-first expense splitting web app for friends, flatmates, and travellers.

Partio runs 100% locally in your browser with zero backend, zero accounts, and zero runtime network calls. Every change is written immediately to IndexedDB inside a transaction.

## Features

- **Three Item Types**: Enter **My items**, **Friends' items**, and **Common items** (with per-item participant checklists) on the active split screen.
- **Live Total Reconciliation**: Compare declared bill total vs. sum of items with one-tap *"Other / unlisted"* remainder assignment.
- **Deterministic Integer-Paise Split Engine**: All money is stored and calculated in integer paise (no floating-point drift), distributing leftover paise deterministically.
- **Greedy Settlement**: Computes the minimum set of payments (*"Rahul pays Me ₹1,070.50"*) with support for single or multiple payers.
- **Split Completed + 10s Undo**: Archives the split into read-only History with a frozen result, opens a fresh empty split, and offers a 10-second Undo toast.
- **History & PDF Export**: Search by title, person, or item; filter by date range; duplicate any past split; export to PDF (`jsPDF` + `jspdf-autotable`); soft-delete to a 30-day Trash with Restore.
- **Dashboard (Recharts)**: Date-filtered summary cards, spend per person, personal vs. common donut, monthly trend, top items, and net balances.
- **Installable PWA**: Workbox precaching for instant offline launch, custom install prompt + iOS Safari instructions, offline reassurance banner, and draft-safe update prompt.
- **Light & Dark Themes**: CSS variable palettes with WCAG AA contrast, Indian digit grouping (`₹1,23,456.50`), and local `@fontsource/inter` fonts.

## Setup & Scripts

```bash
npm install
npm run dev        # Start local dev server
npm test           # Run Vitest unit & integration tests
npm run typecheck  # Run TypeScript type check
npm run lint       # Run ESLint
npm run build      # Type-check and build production bundle + service worker
npm run preview    # Preview production build locally
```

## Folder Structure

```text
src/
  core/
    db/            # Dexie schema, v1->v2 migrations, repositories, snapshots, trash, backup
    engine/        # Pure split, deterministic rounding, and greedy settlement engine
  modules/
    people/        # Manage friends and mark "Me"
    split/         # Active split UI (My items, Friends, Common, Paid by, reconciliation)
    settlement/    # Result view, who pays whom, Split Completed + Undo
    history/       # Completed splits, search/filter, read-only detail, PDF export, Trash
    dashboard/     # Recharts visualizations and summary cards
    settings/      # Theme, currency, backup/restore, snapshots, trash, storage status
    pwa/           # Service worker registration, install prompt, offline & update banners
  shared/
    ui/            # Accessible UI kit (Button, Input, AmountInput, Card, Modal, Toast, etc.)
    hooks/         # Live Dexie settings hook
    utils/         # Integer-paise currency formatting/parsing, date & UUID helpers
    theme/         # Light/dark/system CSS tokens & Zustand theme store
  app/             # Router, responsive AppLayout, DatabaseInitProvider, ThemeProvider
public/
  icons/           # 192x192, 512x512, and maskable 512x512 app icons
```

## How Data Is Stored

- **IndexedDB via Dexie.js (`partio-db`)**: Stores `people`, `splits`, `items`, `settings`, `snapshots`, `trash`, and `drafts`.
- **Write-through transactions**: Every add, edit, or delete writes immediately to IndexedDB; form inputs also persist drafts as you type so half-filled items survive accidental tab closes.
- **Persistent storage**: On first launch Partio calls `navigator.storage.persist()` and displays the protection status in **Settings**.
- **Cross-tab sync**: Uses Dexie `useLiveQuery` and `BroadcastChannel` (`partio-db-sync`) so changes in one tab appear in others.
- **Automatic snapshots**: Keeps the latest 5 snapshots taken automatically before every *Split Completed* and every *Import Backup*.

## How Backup & Restore Works

- **Export Backup** (in **Settings**): Downloads a single JSON file (`partio-backup-YYYY-MM-DD.json`) containing `schemaVersion`, `exportedAt`, `people`, `splits`, `items`, and `settings`.
- **Import Backup**: Strictly validates the JSON structure before touching the database, shows a preview of record counts, takes an automatic pre-import snapshot, and lets you choose **Merge** or **Replace all data**.

## Static Deployment

Build the static bundle with `npm run build`. The `dist/` directory can be deployed to any static host:

- **Netlify / Vercel**: Set build command to `npm run build` and output directory to `dist` (configure SPA fallback rewrite `/* -> /index.html`).
- **GitHub Pages**: Publish `dist/` to `gh-pages` or via GitHub Actions.
