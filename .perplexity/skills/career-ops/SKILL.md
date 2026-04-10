# career-ops Skill — Perplexity Edition

This skill is the Perplexity-native equivalent of the original Claude Code SKILL.md.
All pipeline logic, modes, and commands are identical — only the AI runtime differs.

## Activation

This skill is activated when the user runs any `/career-ops*` command or pastes a job URL.

## Runtime

- **AI:** Perplexity API (`sonar-pro` model)
- **Client:** `lib/perplexity.mjs` — OpenAI-compatible wrapper
- **Mode files:** `modes/` directory (unchanged from upstream)

## Available Commands

See `PERPLEXITY.md` for the full command reference.
All commands map 1:1 to the original career-ops commands.

## Modes Reference

Read the relevant mode file before each evaluation:

| Mode | File |
|------|------|
| oferta | `modes/oferta.md` |
| ofertas | `modes/ofertas.md` |
| contacto | `modes/contacto.md` |
| deep | `modes/deep.md` |
| pdf | `modes/pdf.md` |
| training | `modes/training.md` |
| project | `modes/project.md` |
| tracker | `modes/tracker.md` |
| apply | `modes/apply.md` |
| scan | `modes/scan.md` |
| pipeline | `modes/pipeline.md` |
| batch | `modes/batch.md` |
| patterns | `modes/patterns.md` |
| interview-prep | `modes/interview-prep.md` |

Always load `modes/_shared.md` and `modes/_profile.md` first as context for any mode.
