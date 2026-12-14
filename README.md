# DSA Visual Dry-Run (dsa-trace)

Paste a DSA problem (or load one from the example bank), and the app produces an AI-generated, step-by-step dry-run with live visualizations of arrays, hashmaps, linked lists, trees, graphs, matrices, stacks/queues, and variables. Walk through the steps, re-explain them in simple or technical mode, ask questions about a step, and export the run as a PNG, GIF, or WebM.

## Features

- **Analyze page** (`/`): paste a problem (title, description, examples) or extract it from a LeetCode/HackerRank URL; example bank with search/filter; recent sessions (streak/xp/solved stats).
- **Visualizer page** (`/visualize`): step timeline (play/pause, prev/next, reset), per-step full state snapshots of all data structures, code panels (Python/Java/C++), variable tracking, bookmarks, notes, recall mode, predict mode, step re-explain (simpler/technical), step chat, PNG export, GIF/WebM animation export.
- **Trace mode** (TRACE tab on the analyze page): paste your own Python (recorded with Pyodide `sys.settrace`) or Java (built-in Java-subset interpreter) code plus JSON inputs, and watch the *real* execution — every step is an actual recorded state with changed-variable diffs, no AI involved. Recursion/nested calls show a live call-stack panel. The Java interpreter covers classes/static methods, arrays, `List`/`Map`/`Set`, `Scanner`/`System.out`, and control flow; unsupported constructs error with a line number.
- **Complexity Lab** (`/lab`): empirical bench for brute vs optimal (Two Sum, sorting, binary search, Fibonacci) in Python and Java — measured traced-step growth plotted against the theoretical curve, with a per-size table. Sample code is editable.
- **Learn — Striver's A2Z sheet** (`/learn`): the full 402-question / 18-step sheet (generated from the [Strivers-A2Z-DSA-Sheet](https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet) repo by `scripts/gen-striver-sheet.mjs`) as an accordion tracker with per-step progress, search, status filters, and a **To do / Attempted / Done radio** per question persisted in `localStorage`. Each question opens a solution page (`/learn/:id`) with curated Java code (210+ problems; the rest show the repo's reference C++), links to the GitHub reference and the official TUF sheet, prev/next navigation, and one-click "Analyze with AI" seeding.
- **Exam mode:** 60-second timed predict run in the visualizer (EXAM toggle next to PREDICT), score pill + countdown, summary toast at time-up.
- **Themes:** light / dark / system, chosen from the header menu or the command palette and persisted in `localStorage` (`dsa-trace-theme`). An inline script in `index.html` applies it before first paint, so there is no flash of the wrong theme.
- **Command palette** (`Ctrl`/`⌘` + `K`): navigate, load an example, reopen a recent session, run actions (export PNG/GIF, toggle split view), and switch theme — arrow keys to move, `Enter` to run, `Esc` to dismiss.
- **Predict mode:** alongside recall mode, asks "what will `<var>` be after this step?" with four shuffled options derived from the per-step variable snapshots (no extra AI calls). Correct/wrong chips, `1`–`4` shortcuts, skip, running score, summary toast.
- **Animation export:** GIF (encoded in a Web Worker) or WebM (offscreen canvas + `MediaRecorder`), with configurable seconds-per-step and width, an even 60-step sample cap, progress + cancel, preview, and a `dsa-trace-<title>` filename.
- **Compiler page** (`/compiler`, lazy-loaded): in-browser playground with Python (Pyodide 0.29.3 in a Web Worker) and Java (the same subset interpreter as trace mode, incl. `Scanner` stdin) modes — no code ever runs on the API server. CodeMirror editor with per-language highlighting (token syntax theme, font/tab settings), stdin tab feeding `input()`/`Scanner`, per-language starter templates (Hello world, Two Sum, Read input), debounced localStorage autosave per language, streamed output with Copy/Clear, red gutter marker on the error line with traceback click-to-jump, 10s timeout and Stop via worker restart (Python). The visualizer's Python code panel can hand its code over via **Open in compiler**.
- **API server** (`artifacts/api-server`, Express 5): `POST /api/analyze` (Groq, with model fallback + caching), `POST /api/explain-step`, `POST /api/step-chat`, `POST /api/extract-problem`, `GET /api/healthz`.
- Client validates the AI response against a Zod schema before rendering.

## Keyboard

| Key | Action |
| --- | --- |
| `Ctrl` / `⌘` + `K` | Open the command palette |
| `←` / `→` | Previous / next step |
| `Space` | Play / pause |
| `R` | Reset to step 1 |
| `B` | Bookmark the current step |
| `S` | Toggle split view (wide screens) |
| `F` | Toggle sync/free split playback |
| `1`–`4` | Pick a predict-mode option |

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, OpenAI SDK (Groq), pino logging
- Web: Vite 7, React 19, wouter (routing), Tailwind CSS v4, shadcn-style UI components, framer-motion, recharts, CodeMirror 6 + Pyodide 0.29.3 (CDN, lazy `/compiler` route only)
- Codegen (optional): Orval from the OpenAPI spec

## Dependencies

The main dependencies in use include:

- **Frontend and UI:** React, React DOM, Vite, TypeScript, Tailwind CSS, Framer Motion, Wouter, Lucide React, Radix UI components, and Zod.
- **API:** Express, CORS, Pino logging, and the OpenAI SDK. The API calls Groq through that SDK.
- **Visualization and utilities:** `html2canvas` for image export, `gifenc` for GIF encoding (in a Web Worker), plus `react-hook-form`, `date-fns`, `recharts`, `sonner`, and related UI packages. Some are scaffolding or component-library dependencies rather than central to the current app flow.
- **Workspace tooling:** pnpm, Orval, Drizzle ORM/Drizzle Kit, PostgreSQL's `pg` driver, and esbuild.
- **Present in package manifests but apparently unused by the current app code:** `@google/generative-ai`; also some API/database packages are declared without being used by the current routes.

## Repo map

- `artifacts/api-server` — Express API (routes in `src/routes/`, bundled to `dist/` with esbuild)
- `artifacts/dsa-visualizer` — Vite React SPA (pages in `src/pages/`, shared header in `src/components/layout/`, compiler in `src/components/compiler/` + `src/lib/compiler/`, AI client in `src/lib/ai/`)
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
node node_modules/vite/bin/vite.js --config vite.config.ts --host 0.0.0.0
```

Local dev needs no `VITE_API_URL`: the client calls relative `/api` paths and Vite proxies them to the API server (`VITE_API_PROXY`, default `http://localhost:8099` — set it if your API runs on another port). Set `VITE_API_URL` only when the frontend is served from a different origin than the API (e.g. a deployed static build).

Then open <http://localhost:18577>. The app is at `/` (analyze) and `/visualize` (visualizer).

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | API server, Vite | API port (default 8080 in the Replit config); Vite port (18577) |
| `BASE_PATH` | Vite | base path for the app (must be set; `/` here) |
| `VITE_API_URL` | Vite frontend | Base URL of the API when served cross-origin (e.g. `http://localhost:8080`); unset = same-origin (dev/preview proxy to `VITE_API_PROXY`) |
| `VITE_API_PROXY` | Vite frontend | Dev/preview proxy target for `/api` (default `http://localhost:8099`) |
| `GROQ_API_KEY` | API server | Groq API key for `/api/analyze`, `/api/explain-step`, `/api/step-chat`, `/api/extract-problem` (required — server exits at startup without it) |
| `ALLOWED_ORIGINS` | API server | Comma-separated CORS allowlist (e.g. `https://your-site.example,http://localhost:18577`). Empty = permissive in dev (`NODE_ENV` unset/development), deny cross-origin in production |
| `ANALYZE_RATE_PER_MIN` | API server | Optional override for the `/api/analyze` + `/api/analyze-alt` rate limit (default `10`) |
| `EXTRACT_RATE_PER_MIN` | API server | Optional override for `/api/explain-step`, `/api/step-chat`, `/api/extract-problem` (default `30`) |
| `GLOBAL_ANALYZE_RATE_PER_MIN` | API server | Global cap of analyze-family requests per minute (default `60`) |
| `TRUST_PROXY` | API server | Trust proxy hop count (default `1`); set to `0` behind a direct connection |
| `LOG_LEVEL` | API server | pino log level (default `info`) |

## Deployment

1. Build both artifacts (from the repo root, `pnpm install --ignore-scripts` first on Windows):
   ```powershell
   cd artifacts/api-server; node ./build.mjs
   cd ../dsa-visualizer; $env:PORT='18577'; $env:BASE_PATH='/'; node node_modules/vite/bin/vite.js build --config vite.config.ts
   ```
2. Run the API with env set: `PORT`, `GROQ_API_KEY` (required — the server fails fast without it), and `ALLOWED_ORIGINS` set to your frontend's origin(s). Behind a reverse proxy, either serve the frontend same-origin (leave `VITE_API_URL` empty) or add the public site origin to `ALLOWED_ORIGINS`.
3. Serve `artifacts/dsa-visualizer/dist/public` with any static host.
4. Health check: `GET /api/healthz` → `{ "status": "ok" }`.
5. Protection built in: per-IP rate limits (analyze 10/min, other routes 30/min → `429 { "error": "rate_limited", "retryAfter": <seconds> }` + `Retry-After` header), 100kb JSON body limit, 8,000-char problem-text cap, 45s Groq timeout (504), 48h/24h in-memory caches capped at 200 entries.

To test the 429 path locally: start the API with `$env:ANALYZE_RATE_PER_MIN='2'`, then submit **Analyze** 3 times quickly — the 3rd shows the rate-limit toast with a live countdown and disables the button until it ends.

## Infrastructure & resilience

- **Rate limiting (per IP, in-memory):** `/api/analyze` + `/api/analyze-alt`: 10/min (override `ANALYZE_RATE_PER_MIN`); `/api/explain-step`, `/api/step-chat`, `/api/extract-problem`: 30/min (override `EXTRACT_RATE_PER_MIN`); global cap of 60 analyze-family requests/min (override `GLOBAL_ANALYZE_RATE_PER_MIN`). Exceeding a limit returns `429` with header `Retry-After: <seconds>` and body `{ "error": "rate_limited", "retryAfter": <seconds> }`. The client shows a live-countdown toast, disables **Analyze** until the window resets, and preserves your input.
- **Request guards:** JSON bodies capped at 100kb (413 beyond that), problem text capped at 8,000 characters (400 beyond that), CORS allowlist via `ALLOWED_ORIGINS` (permissive only outside production).
- **Groq calls:** 45s timeout via `AbortController` → `504` on timeout. On a Groq 429 the server reads `retry-after` and tries the next model in `MODELS`; if all models are rate-limited it returns our own `429` with `retryAfter`. Exactly one retry on 5xx/network errors.
- **Dedupe + caching:** identical in-flight analyze requests (same text hash) share one upstream call. Server caches analyze responses 48h and explain/extract responses 24h, each capped at ~200 entries (simple LRU). The client also caches the last ~20 analyze results in `localStorage` keyed by a hash of the problem text and checks it before calling the API.
- **Startup & logging:** the API refuses to start without `GROQ_API_KEY`. Request logs include id, route, status, latency, and model — never the API key or full problem text.
- **Client resilience:** React error boundary with a back-to-home fallback; online/offline banner (Analyze disabled while offline); header API status pill polling `GET /api/healthz`; "waking up server…" hint if the first request takes over 4s; 2s cooldown against double submits; distinct messages for 429, 400/413, 504 timeout, network failures, and invalid AI responses.
- **Health check:** `GET /api/healthz` → `{ "status": "ok" }`.
- **Compiler (client-only):** Python executes in a Web Worker via Pyodide 0.29.3 loaded from jsDelivr — nothing runs on the API server. The shared header (`AppHeader`) polls `/api/healthz` for its API status dot on every page.

## Notes / gotchas

- `pnpm-workspace.yaml` overrides strip non-Linux native binaries (esbuild, rollup, @tailwindcss/oxide, lightningcss). On Windows those binaries are missing unless the `win32` override lines are removed temporarily and the workspace is reinstalled.
- The Groq model list in `artifacts/api-server/src/routes/analyze.ts` (`MODELS`) and the hardcoded model in the explain/step-chat handlers may need updating if your Groq key has access to different models.
- The API server caches analyze responses for 48h and explain/step-chat responses for 24h.
- **Usage heatmap (local tooling):** third-party `oc-stats` only understands the OpenCode V1 DB schema, so on OpenCode V2 it shows stale data (V2 support is still an unmerged upstream PR). For a live V2 heatmap use `oc-heatmap`, which reads `session_v2` / `session_message` from `~/.local/share/opencode/opencode.db` and opens a 365-day activity page in the browser.
- **Compiler limitations:** no pip and no network from user code — only Pyodide's bundled stdlib is available (extra packages would need on-demand loading); execution is single-threaded with a 10s timeout (Stop/timeout restarts the worker) and output capped at ~200KB. First load downloads Pyodide from jsDelivr, so `/compiler` needs internet once — offline/CDN-blocked shows a Retry failure state instead of running.
