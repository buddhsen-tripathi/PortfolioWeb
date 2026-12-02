# Contributing

Thanks for helping. This repo is a template that people fork and make their own, so every change should work for any config, not just yours.

## Ground rules

- **No personal data in code.** Names, handles, project names, URLs and images belong in the site config, which lives on R2 or in git-ignored files. Code, comments, examples and tests use demo values like "Alex Rivera" or "Acme Cloud".
- **Anything a user might want to change goes in the config.** Components only hold generic interface words like "Featured" or "Keep reading". If you add a feature that needs new text or a new setting, add a key to `src/site.config.ts` with a demo default and a comment that explains it.
- **New config keys need defaults.** Existing configs on R2 won't have your key, so the site has to work without it.
- **The site has to run with no keys.** A fresh clone with no `.env.local` must build and show the demo. Features that need a service (R2, Supabase, GitHub) should quietly hide when it isn't set up.

## Setup

```bash
bun install
bun run dev
```

See the [README](README.md) for the config and environment variables.

## Before you open a pull request

```bash
bun run lint
bun run typecheck
bun run build
```

CI runs the same three commands with no secrets set. If you changed something visible, add a screenshot to the pull request, ideally in both light and dark themes.

If your change adds or renames a config key, update the configuration table in the README.

## Reporting bugs

Open an issue with the steps to reproduce, what you expected, and what happened. If the bug depends on your config, include the relevant part with your personal details replaced by demo values.
