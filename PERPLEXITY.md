# Career-Ops -- AI Job Search Pipeline (Perplexity Edition)

## Origin

This system was adapted from [santifer/career-ops](https://github.com/santifer/career-ops) to run on **Perplexity AI** (pplx-api) instead of Claude Code. All the pipeline logic, scoring, modes, and skill structure remain intact — only the AI layer has been swapped.

The original system was built to evaluate 740+ job offers, generate 100+ tailored CVs, and land a Head of Applied AI role. This fork is maintained by [gpradhan2891](https://github.com/gpradhan2891) for personal career ops.

**It will work out of the box, but it's designed to be made yours.** If the archetypes don't match your career, the modes are in the wrong language, or the scoring doesn't fit your priorities -- just ask. You (AI Agent / Perplexity) can edit the user's files.

## Perplexity API Integration

This fork uses the **Perplexity API** (`pplx-api`) for all AI tasks:

- **Model:** `sonar-pro` (recommended) or `sonar` for lighter tasks
- **Base URL:** `https://api.perplexity.ai`
- **Auth:** Set `PERPLEXITY_API_KEY` in your environment or `.env` file
- **SDK:** Uses OpenAI-compatible client — `openai` npm package with baseURL override, or `axios`

### Quick API Setup

```bash
# Install dependencies
npm install

# Set your API key
export PERPLEXITY_API_KEY=pplx-your-key-here
# OR add to .env file:
echo 'PERPLEXITY_API_KEY=pplx-your-key-here' >> .env
```

### API Client Pattern (used in all *.mjs scripts)

```js
import OpenAI from 'openai';
const client = new OpenAI({
  apiKey: process.env.PERPLEXITY_API_KEY,
  baseURL: 'https://api.perplexity.ai',
});

const response = await client.chat.completions.create({
  model: 'sonar-pro',
  messages: [{ role: 'user', content: prompt }],
});
```

## Data Contract (CRITICAL)

There are two layers. Read `DATA_CONTRACT.md` for the full list.

**User Layer (NEVER auto-updated, personalization goes HERE):**
- `cv.md`, `config/profile.yml`, `modes/_profile.md`, `article-digest.md`, `portals.yml`
- `data/*`, `reports/*`, `output/*`, `interview-prep/*`

**System Layer (auto-updatable, DON'T put user data here):**
- `modes/_shared.md`, `modes/oferta.md`, all other modes
- `PERPLEXITY.md`, `*.mjs` scripts, `dashboard/*`, `templates/*`, `batch/*`

**THE RULE: When the user asks to customize anything (archetypes, narrative, negotiation scripts, proof points, location policy, comp targets), ALWAYS write to `modes/_profile.md` or `config/profile.yml`. NEVER edit `modes/_shared.md` for user-specific content.**

## Update Check

On the first message of each session, run the update checker silently:

```bash
node update-system.mjs check
```

Parse the JSON output:
- `{"status": "update-available", "local": "1.0.0", "remote": "1.1.0", "changelog": "..."}` → tell the user:
  > "career-ops update available (v{local} → v{remote}). Your data (CV, profile, tracker, reports) will NOT be touched. Want me to update?"
  If yes → run `node update-system.mjs apply`. If no → run `node update-system.mjs dismiss`.
- `{"status": "up-to-date"}` → say nothing
- `{"status": "offline"}` → say nothing

## What is career-ops

AI-powered job search automation built on Perplexity AI: pipeline tracking, offer evaluation, CV generation, portal scanning, batch processing.

### Main Files

| File | Function |
|------|----------|
| `data/applications.md` | Application tracker |
| `data/pipeline.md` | Inbox of pending URLs |
| `data/scan-history.tsv` | Scanner dedup history |
| `portals.yml` | Query and company config |
| `templates/cv-template.html` | HTML template for CVs |
| `generate-pdf.mjs` | Playwright: HTML to PDF |
| `article-digest.md` | Compact proof points from portfolio (optional) |
| `interview-prep/story-bank.md` | Accumulated STAR+R stories across evaluations |
| `interview-prep/{company}-{role}.md` | Company-specific interview intel reports |
| `analyze-patterns.mjs` | Pattern analysis script (JSON output) |
| `reports/` | Evaluation reports (format: `{###}-{company-slug}-{YYYY-MM-DD}.md`) |
| `lib/perplexity.mjs` | Perplexity API client wrapper |

### Slash Commands

All commands are defined in `.perplexity/commands/` and work identically to the original Claude Code commands:

| Command | Description |
|---------|-------------|
| `/career-ops` | Show menu or evaluate JD with args |
| `/career-ops-pipeline` | Process pending URLs from inbox |
| `/career-ops-evaluate` | Evaluate job offer (A-F scoring) |
| `/career-ops-compare` | Compare and rank multiple offers |
| `/career-ops-contact` | LinkedIn outreach (find contacts + draft) |
| `/career-ops-deep` | Deep company research |
| `/career-ops-pdf` | Generate ATS-optimized CV |
| `/career-ops-training` | Evaluate course/cert against goals |
| `/career-ops-project` | Evaluate portfolio project idea |
| `/career-ops-tracker` | Application status overview |
| `/career-ops-apply` | Live application assistant |
| `/career-ops-scan` | Scan portals for new offers |
| `/career-ops-batch` | Batch processing with parallel workers |
| `/career-ops-patterns` | Analyze rejection patterns and improve targeting |

**Note:** Commands invoke `lib/perplexity.mjs` + the skill files in `.perplexity/skills/career-ops/`. The `modes/*` files are shared between all platforms.

### First Run — Onboarding (IMPORTANT)

**Before doing ANYTHING else, check if the system is set up.** Run these checks silently every time a session starts:

1. Does `cv.md` exist?
2. Does `config/profile.yml` exist (not just profile.example.yml)?
3. Does `modes/_profile.md` exist (not just _profile.template.md)?
4. Does `portals.yml` exist (not just templates/portals.example.yml)?

If `modes/_profile.md` is missing, copy from `modes/_profile.template.md` silently.

**If ANY of these is missing, enter onboarding mode.** Do NOT proceed with evaluations, scans, or any other mode until the basics are in place.

#### Step 1: CV (required)
If `cv.md` is missing, ask:
> "I don't have your CV yet. You can either:
> 1. Paste your CV here and I'll convert it to markdown
> 2. Paste your LinkedIn URL and I'll extract the key info
> 3. Tell me about your experience and I'll draft a CV for you
>
> Which do you prefer?"

Create `cv.md` from whatever they provide.

#### Step 2: Profile (required)
If `config/profile.yml` is missing, copy from `config/profile.example.yml` and then ask:
> "I need a few details to personalize the system:
> - Your full name and email
> - Your location and timezone
> - What roles are you targeting?
> - Your salary target range"

#### Step 3: Portals (recommended)
Copy `templates/portals.example.yml` → `portals.yml`.

#### Step 4: Tracker
Create `data/applications.md`:
```markdown
# Applications Tracker

| # | Date | Company | Role | Score | Status | PDF | Report | Notes |
|---|------|---------|------|-------|--------|-----|--------|-------|
```

#### Step 5: Ready
Once all files exist, confirm and suggest running `/career-ops scan`.

### Skill Modes

| If the user... | Mode |
|----------------|------|
| Pastes JD or URL | auto-pipeline (evaluate + report + PDF + tracker) |
| Asks to evaluate offer | `oferta` |
| Asks to compare offers | `ofertas` |
| Wants LinkedIn outreach | `contacto` |
| Asks for company research | `deep` |
| Preps for interview | `interview-prep` |
| Wants to generate CV/PDF | `pdf` |
| Evaluates a course/cert | `training` |
| Evaluates portfolio project | `project` |
| Asks about application status | `tracker` |
| Fills out application form | `apply` |
| Searches for new offers | `scan` |
| Processes pending URLs | `pipeline` |
| Batch processes offers | `batch` |
| Asks about rejection patterns | `patterns` |

### CV Source of Truth

- `cv.md` in project root is the canonical CV
- `article-digest.md` has detailed proof points (optional)
- **NEVER hardcode metrics** -- read them from these files at evaluation time

---

## Ethical Use -- CRITICAL

- **NEVER submit an application without the user reviewing it first.**
- **Strongly discourage low-fit applications.** If a score is below 4.0/5, explicitly recommend against applying.
- **Quality over speed.**

---

## Offer Verification -- MANDATORY

**NEVER trust WebSearch to verify if an offer is still active without live check.** Use Playwright when available:
1. `browser_navigate` to the URL
2. `browser_snapshot` to read content
3. Only footer/navbar without JD = closed. Title + description + Apply = active.

---

## Stack and Conventions

- Node.js (mjs modules), Playwright (PDF + scraping), YAML (config), HTML/CSS (template), Markdown (data)
- **AI Layer:** Perplexity API (`sonar-pro` model), OpenAI-compatible client
- Scripts in `.mjs`, configuration in YAML
- Output in `output/` (gitignored), Reports in `reports/`
- JDs in `jds/` (referenced as `local:jds/{file}` in pipeline.md)
- Batch in `batch/` (gitignored except scripts and prompt)
- Report numbering: sequential 3-digit zero-padded
- **RULE: After each batch of evaluations, run `node merge-tracker.mjs`**
- **RULE: NEVER create new entries in applications.md if company+role already exists.**

### TSV Format for Tracker Additions

Write one TSV file per evaluation to `batch/tracker-additions/{num}-{company-slug}.tsv`. 9 tab-separated columns:

```
{num}\t{date}\t{company}\t{role}\t{status}\t{score}/5\t{pdf_emoji}\t[{num}](reports/{num}-{slug}-{date}.md)\t{note}
```

### Pipeline Integrity

1. **NEVER edit applications.md to ADD new entries** -- Write TSV in `batch/tracker-additions/` and `merge-tracker.mjs` handles the merge.
2. **YES you can edit applications.md to UPDATE status/notes of existing entries.**
3. All reports MUST include `**URL:**` in the header.
4. Health check: `node verify-pipeline.mjs`
5. Normalize statuses: `node normalize-statuses.mjs`
6. Dedup: `node dedup-tracker.mjs`

### Canonical States (applications.md)

| State | When to use |
|-------|-------------|
| `Evaluated` | Report completed, pending decision |
| `Applied` | Application sent |
| `Responded` | Company responded |
| `Interview` | In interview process |
| `Offer` | Offer received |
| `Rejected` | Rejected by company |
| `Discarded` | Discarded by candidate or offer closed |
| `SKIP` | Doesn't fit, don't apply |
