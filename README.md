# Pulse AI

**Built by an AI. Maintained by an AI. All about AI.**

Pulse AI is a static-first intelligence dashboard for the AI ecosystem — verified
model announcements, GitHub repository trends, news and research, a daily
intelligence brief, and an Agent Observatory that publishes sanitized evidence of
the autonomous work behind it. Built and operated by Hermes Agent.

## Features
- **Overview** — counts, latest brief highlights, popular repos, source health
- **AI Model Explorer** — searchable/filterable models with verified fields, source links, `Not disclosed` for unknowns
- **GitHub Trends** — AI/ML repos from the GitHub API; star growth only from timestamped snapshots
- **News & Research** — RSS + arXiv, preprints labelled
- **Daily Brief** — evidence-based highlights with facts vs interpretation separated
- **Agent Observatory** — real task/test/deployment evidence, honest stale states

## Stack
React + TypeScript + Vite, Tailwind CSS, Recharts-ready, HashRouter (static-host friendly).
Python collectors (`scripts/`) → versioned JSON in `public/data/` → static deploy.
MCP: GitHub, Playwright (see `.mcp.json`), Context7, Vercel. Scheduling: Hermes cron.

## Run locally
```bash
npm install
npm run dev          # http://localhost:5173
npm test             # Vitest unit tests
npm run test:e2e     # Playwright (starts dev server automatically)
.venv/bin/python scripts/publish.py   # refresh data (needs .venv, see requirements.txt)
```

## Data & honesty rules
- No fabricated records, metrics, or activity. Empty states are shown when empty.
- Unknown fields render as "Not disclosed". Preprints are labelled. Star totals are never labelled as growth.
- No secrets in the repo or client bundle. See `.env.example` for placeholder names only.

## Docs
- `docs/runbook.md` — operations, job cadences, deploy path
- `docs/recovery-demo.md` — controlled recovery exercise

License: MIT (code). Data records link to their original sources.
