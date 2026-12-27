# Malini? Minibus taxi fares in isiZulu and English

"Malini?" means "how much?" in isiZulu. I am building a small web app where passengers can look up what others pay on a minibus taxi route and share the fare they paid.

## Why this matters

Minibus taxis carry most of South Africa's public transport passengers, but fares are not published in one place. You find out at the rank, or you ask someone.

## Status

This is the first milestone: the project skeleton.

- Next.js app with every page in isiZulu (`/zu`) and English (`/en`)
- Theme tokens in one file, with tests for contrast and for matching translations

Next: load the City of Cape Town's public taxi route data into MongoDB, then fare reporting, then the full interface.

## Run it locally

You need Node.js 22.

```bash
make setup
make run      # http://localhost:3000
make check    # type check, lint, tests, formatting
```

## Tech stack

TypeScript, Next.js (App Router), next-intl, Vitest, ESLint and Prettier. MongoDB comes in the next milestone.
