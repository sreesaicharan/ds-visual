# DSA Visual Dry-Run (dsa-trace)

Paste a DSA problem (or load one from the example bank), and the app produces an AI-generated, step-by-step dry-run with live visualizations of arrays, hashmaps, linked lists, trees, graphs, matrices, stacks/queues, and variables. Walk through the steps, re-explain them in simple or technical mode, ask questions about a step, and export the current step as a PNG.

## Features

- **Analyze page** (`/`): paste a problem (title, description, examples) or extract it from a LeetCode/HackerRank URL; example bank with search/filter; recent sessions (streak/xp/solved stats).
- **Visualizer page** (`/visualize`): step timeline (play/pause, prev/next, reset), per-step full state snapshots of all data structures, code panels (Python/Java/C++), variable tracking, bookmarks, notes, recall mode, step re-explain (simpler/technical), step chat, PNG export.
- **API server** (`artifacts/api-server`, Express 5): `POST /api/analyze` (Groq, with model fallback + caching), `POST /api/explain-step`, `POST /api/step-chat`, `POST /api/extract-problem`, `GET /api/healthz`.
- Client validates the AI response against a Zod schema before rendering.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, OpenAI SDK (Groq), pino logging
- Web: Vite 7, React 19, wouter (routing), Tailwind CSS v4, shadcn-style UI components, framer-motion, recharts
- Codegen (optional): Orval from the OpenAPI spec

## Dependencies

The main dependencies in use include:

- **Frontend and UI:** React, React DOM, Vite, TypeScript, Tailwind CSS, Framer Motion, Wouter, Lucide React, Radix UI components, and Zod.
- **API:** Express, CORS, Pino logging, and the OpenAI SDK. The API calls Groq through that SDK.
- **Visualization and utilities:** `html2canvas` for image export, plus `react-hook-form`, `date-fns`, `recharts`, `sonner`, and related UI packages. Some are scaffolding or component-library dependencies rather than central to the current app flow.
- **Workspace tooling:** pnpm, Orval, Drizzle ORM/Drizzle Kit, PostgreSQL's `pg` driver, and esbuild.
- **Present in package manifests but apparently unused by the current app code:** `@google/generative-ai`; also some API/database packages are declared without being used by the current routes.

## Repo map

- `artifacts/api-server` — Express API (routes in `src/routes/`, bundled to `dist/` with esbuild)
- `artifacts/dsa-visualizer` — Vite React SPA (pages in `src/pages/`, components in `src/components/`, AI client in `src/lib/ai/`)
- `lib/api-zod`, `lib/api-spec`, `lib/api-client-react` — generated Zod schemas / OpenAPI client
- `lib/db` — Drizzle schema (not required for the visualizer run)
- `scripts` — workspace helper

## Setup & run

Requirements: Node 24+, pnpm. On Windows, `sh` is not available, so install with `--ignore-scripts`:

```powershell
pnpm install --ignore-scripts
```

Build the API server (from the repo root):

```powershell
cd artifacts/api-server
node ./build.mjs
```

Start the API server (set `GROQ_API_KEY` for the AI features):

```powershell
$env:PORT='8080'
$env:GROQ_API_KEY='YOUR_GROQ_KEY'
node --enable-source-maps ./dist/index.mjs
```

Start the frontend (vite.config.ts requires `PORT` and `BASE_PATH`):

```powershell
cd artifacts/dsa-visualizer
$env:PORT='18577'
$env:BASE_PATH='/'
$env:VITE_API_URL='http://localhost:8080'
node node_modules/vite/bin/vite.js --config vite.config.ts --host 0.0.0.0
```

Then open <http://localhost:18577>. The app is at `/` (analyze) and `/visualize` (visualizer).

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | API server, Vite | API port (default 8080 in the Replit config); Vite port (18577) |
| `BASE_PATH` | Vite | base path for the app (must be set; `/` here) |
| `VITE_API_URL` | Vite frontend | Base URL of the API (e.g. `http://localhost:8080`); defaults to same-origin |
| `GROQ_API_KEY` | API server | Groq API key for `/api/analyze`, `/api/explain-step`, `/api/step-chat`, `/api/extract-problem` |

## Notes / gotchas

- `pnpm-workspace.yaml` overrides strip non-Linux native binaries (esbuild, rollup, @tailwindcss/oxide, lightningcss). On Windows those binaries are missing unless the `win32` override lines are removed temporarily and the workspace is reinstalled.
- The Groq model list in `artifacts/api-server/src/routes/analyze.ts` (`MODELS`) and the hardcoded model in the explain/step-chat handlers may need updating if your Groq key has access to different models.
- The API server caches analyze responses for 48h and explain/step-chat responses for 24h.
