# AGENTS.md

This file tells AI coding agents (Codex, Copilot Workspace, etc.) how to work with this repo.

## Primary Instruction File

The main instruction file for this project is **`PERPLEXITY.md`** (not CLAUDE.md).
Always read `PERPLEXITY.md` first before any task.

## Key Rules

- Never overwrite user data files: `cv.md`, `config/profile.yml`, `modes/_profile.md`, `data/*`, `reports/*`
- Never commit secrets: `PERPLEXITY_API_KEY` must stay in `.env` (gitignored)
- After adding tracker entries, always run: `node merge-tracker.mjs`
- Scripts are ES modules (`.mjs`), Node 18+
- The AI layer is `lib/perplexity.mjs` — use it for all LLM calls

## Architecture

```
lib/perplexity.mjs     ← Perplexity API client (replaces Claude SDK)
.perplexity/           ← Skill + command definitions (replaces .claude/)
modes/                 ← Prompt mode files (shared, unchanged)
config/                ← User profile YAML
data/                  ← Application tracker, pipeline inbox
reports/               ← Evaluation reports
batch/                 ← Batch processing scripts
templates/             ← CV template, state definitions
```
