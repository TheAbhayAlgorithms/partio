# Partio

An installable, offline-first expense splitting web app for friends, flatmates, and travellers.

## Key Features

- **Three Item Types**: Enter **My items**, **Friends' items**, and **Common items** with per-item participant checklists.
- **Deterministic Integer-Paise Engine**: Stores and calculates money in integer paise to prevent floating-point drift, with greedy minimum-payment settlement.
- **History & PDF Export**: Search splits, duplicate past splits, soft-delete to a 30-day Trash with restore, and export via `jsPDF` + `jspdf-autotable`.
- **Analytics Dashboard**: Recharts summary cards, spend per person, personal vs. common donut, monthly trend, and net balances.
- **Installable PWA**: Offline-first IndexedDB storage (`dexie`) and Workbox precaching via `vite-plugin-pwa`.

## Tech Stack

- **Frontend**: React 18, TypeScript 5.6, Vite 7, Tailwind CSS 3, Zustand, React Router 7
- **Storage & Charts**: Dexie (IndexedDB), Recharts, Lucide React, `@fontsource/inter`
- **Testing**: Vitest, Testing Library, `fake-indexeddb`, jsdom

## Prerequisites

- Node.js 18+ and npm

## Installation & Running

```bash
git clone https://github.com/TheAbhayAlgorithms/partio.git
cd partio
npm install
npm run dev
```

Available scripts in `package.json`:

- `npm run dev` — Start Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build with Vite
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest suite (`vitest run`)

## Tests

```bash
npm test
```

## Folder Structure

```text
.
├── public/           # Static and PWA assets
├── src/              # Application source, split engine, Dexie DB, and components
├── index.html        # Entry HTML
├── package.json      # Scripts and dependencies
├── vercel.json       # Vercel deployment config
└── vite.config.ts    # Vite + PWA configuration
```

## Design Decisions & Known Limitations

- **100% client-side**: All data is persisted locally in IndexedDB with zero backend or account system; clearing browser storage removes local splits unless exported.

## Contributing

1. Fork the repository and create a feature branch.
2. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before opening a pull request.
