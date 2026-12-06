# Pulse AI operations runbook

## Pipeline
`scripts/publish.py` (venv: `.venv/bin/python`) collects GitHub repos + RSS/arXiv news,
validates against schemas (`scripts/validate.py`), and atomically publishes
`public/data/pulse.json`. On any source failure it keeps last-known-good data.
The daily brief is assembled by the Hermes agent from collected evidence via
`scripts/make_brief.py` (stdin JSON) — facts and interpretation are kept separate.

## Jobs (Hermes cron)
| Cadence | Task |
|---|---|
| every 3h | model discovery (curated registry refresh) |
| every 6h | repo + news collection (`scripts/publish.py`) |
| every 12h | research papers refresh (arXiv in same pipeline) |
| daily 08:00 IST | daily brief generation |
| every 30m | HTTP health check (`scripts/healthcheck.py`) |
| daily | full Playwright regression + operations summary |

All jobs share the publish lock; `publish.py` refuses to run concurrently.

## Deploy (documented fallback path)
`npm run build` → `dist/`. Deploy the `dist/` directory with Vercel MCP
(`create_deployment`) or any static host; verify the live URL over HTTPS.
No secrets are needed in the client bundle — data ships as static JSON.

## Recovery demo
See `docs/recovery-demo.md`.
