# /career-ops

Main entry point for the career-ops pipeline.

## Usage

```
/career-ops [command] [args]
```

Without arguments, shows the full command menu and awaits input.
With a URL or JD text, runs the full auto-pipeline (evaluate → report → PDF → tracker).

## Implementation

Load `PERPLEXITY.md` for system context, then load `modes/_shared.md` and `modes/_profile.md`,
then dispatch to the appropriate mode file based on the command.

Uses `lib/perplexity.mjs` for all AI calls.
