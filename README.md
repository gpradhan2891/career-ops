# career-ops ✦ Perplexity Edition

> AI-powered job search pipeline — offer evaluation, CV generation, portal scanning, batch processing.
> Powered by **Perplexity AI** (pplx-api / sonar-pro).

Forked and adapted from [santifer/career-ops](https://github.com/santifer/career-ops).
All pipeline logic, scoring modes, and skill structure are preserved — only the AI layer has been swapped from Claude to Perplexity.

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/gpradhan2891/career-ops.git
cd career-ops

# 2. Install
npm install

# 3. Set your Perplexity API key
echo 'PERPLEXITY_API_KEY=pplx-your-key-here' > .env

# 4. Verify setup
node doctor.mjs

# 5. Run your first scan
node scan.mjs
```

---

## Getting Your Perplexity API Key

1. Go to [perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)
2. Generate an API key
3. Add to `.env`: `PERPLEXITY_API_KEY=pplx-...`

Your Perplexity subscription covers API usage up to its tier limits.

---

## Architecture

```
lib/perplexity.mjs     ← Perplexity API client (OpenAI-compatible wrapper)
.perplexity/           ← Skill & command definitions
modes/                 ← Prompt modes (oferta, pdf, deep, scan, ...)
config/profile.yml     ← Your profile (name, target roles, salary, etc.)
cv.md                  ← Your CV (canonical source of truth)
data/pipeline.md       ← Job URL inbox
data/applications.md   ← Application tracker
reports/               ← Evaluation reports
output/                ← Generated PDFs
templates/             ← CV HTML template, state definitions
batch/                 ← Batch processing
```

---

## Commands

| Script | What it does |
|--------|--------------|
| `node scan.mjs` | Scan job portals for new offers |
| `node generate-pdf.mjs` | Generate ATS-optimized CV PDF |
| `node analyze-patterns.mjs` | Analyze rejection patterns |
| `node merge-tracker.mjs` | Merge batch TSV additions into tracker |
| `node verify-pipeline.mjs` | Health check pipeline integrity |
| `node dedup-tracker.mjs` | Remove duplicate tracker entries |
| `node normalize-statuses.mjs` | Normalize status values |
| `node doctor.mjs` | Full system health check |
| `node update-system.mjs check` | Check for upstream updates |

---

## Key Files to Customize

| File | What to edit |
|------|--------------|
| `cv.md` | Your CV in markdown |
| `config/profile.yml` | Name, target roles, salary, location |
| `modes/_profile.md` | Archetypes, scoring weights, negotiation |
| `portals.yml` | Job portals and company watchlist |
| `article-digest.md` | Portfolio proof points |

**Never edit `modes/_shared.md` for personal customization** — it's a system file.

---

## Upstream Sync

This fork tracks [santifer/career-ops](https://github.com/santifer/career-ops).
Mode files (`modes/`) and utility scripts (`*.mjs`) can be updated from upstream.
User data files (`cv.md`, `config/profile.yml`, `modes/_profile.md`, `data/*`) are never overwritten.

```bash
# Pull upstream mode/script updates
node update-system.mjs apply
```

---

## License

MIT — see [LICENSE](LICENSE)

Original system by [santifer](https://santifer.io) | Perplexity adaptation by [gpradhan2891](https://github.com/gpradhan2891)
