# Request Board

A tiny Dockerized request board with fake local users, fake requests, an Express API, and Postgres.

The app is intentionally small so changes are easy to inspect and test.

## Quick Start

```bash
docker compose up --build
```

Open http://localhost:3000 and switch between Employee, Manager, and Admin.

In another terminal:

```bash
docker compose run --rm test
```

## Local Node Workflow

Use this when you want faster iteration outside Docker.

```bash
npm install
docker compose up -d db
npm run db:reset
npm run dev
```

Run checks:

```bash
npm run typecheck
npm test
```
