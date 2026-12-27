# Malini? Minibus taxi fares in isiZulu and English

"Malini?" means "how much?" in isiZulu. I am building a small web app where passengers can look up what others pay on a minibus taxi route and share the fare they paid.

## Why this matters

Minibus taxis carry most of South Africa's public transport passengers, but fares are not published in one place. You find out at the rank, or you ask someone.

## Status

- Next.js app with every page in isiZulu (`/zu`) and English (`/en`)
- The City of Cape Town's public taxi route layer, cleaned and loaded into MongoDB: 1,466 raw features become 1,087 unique routes between 374 places
- Route search that works in both directions and forgives common spelling variants
- An API for sharing fares anonymously, with a daily limit per phone and a way to delete your own reports
- The typical fare: a median of the newest reports, one per passenger
- Search, route, add-a-route and privacy pages, in both languages
- Works offline: visited pages are saved, and reports made offline are sent later

Next: usage statistics, a deployment guide and a user testing plan.

## How the typical fare works

`src/lib/fares/fareSummary.ts` takes reports from the last 180 days, keeps each passenger's newest one, and uses the 10 newest of those. The typical fare is their median, rounded to 50 cents, so one mistyped R170 does not move a R17 fare. The range shown is the middle half of the reports. Confidence is low below 3 passengers, medium from 3 and high from 6.

## API

| Endpoint              | What it does                                       |
| --------------------- | -------------------------------------------------- |
| `POST /api/reports`   | Share a fare on a route                            |
| `POST /api/routes`    | Add a missing route together with its first fare   |
| `DELETE /api/my-data` | Delete the fares this phone shared, and its cookie |
| `GET /api/health`     | Check that the app can reach its database          |

Errors come back as a code (`duplicate`, `daily_limit`, ...) that the interface translates.

## Data

`make download` fetches the "Taxi Routes" layer from the City of Cape Town's open data service into `data/raw/` (git-ignored). Place names in it are typed by hand, so `src/lib/routes/placeNames.ts` fixes typos (`CROOS ROADS`), joins different spellings of one place, and moves "via" notes into their own field. `make load` prints what it skipped and why.

`tests/fixtures/taxi-routes.sample.geojson` is a small sample of real features used by the tests.

## Run it locally

You need Node.js 22. MongoDB does not need to be installed: `make db` downloads a MongoDB server into `node_modules` and runs it, with its data in `data/mongo/`.

```bash
make setup      # packages, and .env from .env.example
make db         # in its own terminal, leave it running
make download
make load
make run        # http://localhost:3000
make check      # type check, lint, tests, formatting
make test-e2e   # browser tests, needs Google Chrome
make run-demo   # the app on a separate database of made-up fares, with a banner saying so
```

The database is called `local_community_app`. The integration tests start their own temporary MongoDB.

## Tech stack

TypeScript, Next.js (App Router), next-intl, MongoDB, zod, Vitest, Playwright, ESLint and Prettier.
