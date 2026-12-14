# Changelog

All notable changes to dsa-trace are documented here. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Curated Java solutions for all 402 Striver A2Z sheet questions and
  upgraded platform links (LC 283, GFG 351, YT 299, articles 330, CN 309)
- Accounts & cloud sync on PostgreSQL (Drizzle): scrypt/JWT auth with
  rotating refresh cookies, password reset, last-write-wins state sync
- Test suites (Vitest) for the Java interpreter/trace engine, HTML
  export builders, progress counting, and API crypto; GitHub Actions CI
- Spaced-repetition revision queue and activity heatmap on Learn
  progress timestamps; progress JSON export/import backup
- Progressive hint ladder and flashcard reveal on sheet solution pages
- PWA manifest + offline service worker; Docker deployment files

### Fixed
- Auth router double-prefix bug (`/api/api/auth` 404s)
- Blank visualizer from truncated AI responses (server + client
  validation, cache eviction, token-capped model calls)
- Client schema rejecting valid AI payloads (lenient coercion) and
  missing-`VITE_API_URL` dev failures (Vite `/api` proxy)

## [1.0.0]

First complete release: AI analyze + visualizer (predict/recall/exam,
voice narration, split compare, PNG/GIF/WebM/HTML exports), real
execution tracing for Python (Pyodide `sys.settrace`) and Java
(subset interpreter) with call-stack panel, empirical Complexity Lab,
in-browser Compiler (Python + Java), Striver A2Z sheet in Learn
(402 questions, radio progress tracking, Java/C++ solutions, platform
links), command palette, light/dark themes, resizable panes, and
per-IP rate limiting with offline/error resilience.

[Unreleased]: https://github.com/sreesaicharan/ds-visual/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/sreesaicharan/ds-visual/releases/tag/v1.0.0
