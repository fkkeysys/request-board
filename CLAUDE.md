# Claude Code Guide

This project is a small, Dockerized request board app.

Follow `AGENTS.md` as the source of truth for workflow, commands, and evidence expectations.

## App Shape

- Node.js, Express, TypeScript
- Postgres 16
- `pg` for database access
- `zod` for route parameter parsing
- Vitest and Supertest for API tests
- Static HTML in `public/index.html`

## Local User Context

The app uses an `x-user-id` header as a local stand-in for authenticated user context. Do not replace it with a full auth system unless explicitly asked.

Known seeded users:

- `employee-1`
- `manager-1`
- `admin-1`
