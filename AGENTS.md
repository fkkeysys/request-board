# Agent Instructions

This repo is a small request board app.

## Work Style

- Start with read-only exploration before editing.
- Keep changes small enough to review in one sitting.
- Prefer existing patterns over new abstractions.
- Do not add real authentication unless explicitly asked; this app uses `x-user-id` as local user context.
- Do not read or introduce `.env` files, credentials, private keys, or external service tokens.

## Commands

Use Docker for the full workflow:

```bash
docker compose up --build
docker compose run --rm test
```

Use local Node for faster iteration:

```bash
npm install
docker compose up -d db
npm run db:reset
npm run typecheck
npm test
```

## Evidence Required

Before calling work done, summarize:

- Files changed
- Behavior changed
- Tests or checks run
- Failures encountered
- Remaining security or testing risk
