# Malini? Minibus taxi fares in isiZulu and English

"Malini?" means "how much?" in isiZulu. I built a small web app where passengers can look up what others pay on a minibus taxi route and report the fare they paid. Every page is in isiZulu and English, it works on a cheap phone with a bad connection, and there is no sign-up.

It is ready to deploy but not live yet, so there are no real fares in it so far. The next step is a pilot with 10 to 20 passengers.

## Why this matters

Minibus taxis carry about 80% of the South African workers who use public transport ([Stats SA, National Household Travel Survey 2020](https://www.statssa.gov.za/publications/P0320/P03202020.pdf)). I could not find one public place that lists the fares. You find out at the rank, or you ask someone.

Fares also change at short notice. In May 2026, two Cape Town taxi associations [raised fares by R2 to R5 on certain routes](https://groundup.org.za/article/commuters-to-pay-up-to-r5-more-on-taxi-fares-from-monday/) within two weeks of a fuel price increase. For someone taking two or more taxis a day, that is worth knowing before leaving home.

## What it does

- Search by start, end or both. It matches either direction and forgives common spellings ("guguletu", "cross roads").
- Shows the typical fare, the range, how many passengers reported it and how recent it is.
- Report a fare in a few seconds, or add a route that is missing, in any town.
- Works offline: routes you have opened are saved, and reports made offline are sent later.
- Sends a fare to someone on WhatsApp.
- Lets people delete everything their phone has reported.

Screenshots will go in [`docs/screenshots/`](docs/screenshots/README.md).

## Architecture

```mermaid
flowchart LR
    subgraph Load["On my laptop: make download, make load"]
        CITY[City of Cape Town<br/>open data, GeoJSON] --> CLEAN[Clean place names<br/>remove duplicates]
    end

    subgraph Phone
        UI[Pages in isiZulu<br/>and English]
        SW[Service worker<br/>saved pages]
        QUEUE[Reports waiting<br/>for a connection]
        UI --- SW
        UI --- QUEUE
    end

    subgraph Next["Next.js app"]
        PAGES[Server-rendered pages]
        API[API: reports, routes,<br/>my-data]
        FARES[Typical fare<br/>calculation]
        PAGES --> FARES
    end

    subgraph Mongo["MongoDB"]
        ROUTES[(routes)]
        REPORTS[(fareReports)]
    end

    CLEAN --> ROUTES
    UI --> PAGES
    UI -->|report a fare| API
    QUEUE -->|back online| API
    PAGES --> ROUTES
    FARES --> REPORTS
    API --> ROUTES
    API --> REPORTS
```

```
messages/            all interface text: zu.json and en.json
scripts/             download, load, demo data, usage stats, moderation
src/
  app/[locale]/      pages: home and search, route, add a route, about, offline
  app/api/           reports, routes, my-data, health
  components/        interface, with forms/ for everything people submit
  i18n/              language routing
  lib/
    routes/          place name cleaning, import, route queries
    fares/           money, validation, typical fare, report queries
    client/          browser code: API calls and the offline queue
    db/              connection, collection types, indexes
    config.ts        environment variables, checked with zod
  theme/tokens.ts    the only place colours are defined
public/sw.js         service worker
tests/               unit, integration (real MongoDB) and browser tests
```

### Data model

| Collection    | One document is                  | Main fields                                                                    |
| ------------- | -------------------------------- | ------------------------------------------------------------------------------ |
| `routes`      | a route in one direction         | `_id` (the slug in the URL), `origin`, `destination`, `via`, `area`, `path`    |
| `fareReports` | what one passenger paid on a day | `_id` (made by the phone), `routeId`, `fareCents`, `travelledOn`, `deviceHash` |

The route's line is stored inside the route, because it is only ever read with it. Reports are separate because they keep growing. A unique index on device, route and travel date stops the same phone from reporting twice.

### How the typical fare works

The code is in [`src/lib/fares/fareSummary.ts`](src/lib/fares/fareSummary.ts).

1. Take reports from the last 180 days, and keep each phone's newest one.
2. Use the 10 newest of those, so the number follows a fare increase quickly.
3. Show the median, rounded to 50 cents. If someone types R170 instead of R17, the median hardly moves, but an average would.
4. Show the middle half of the reports as the range, and label the result by how many phones reported: few (1 to 2), some (3 to 5) or well reported (6 or more).

### API

| Endpoint              | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `POST /api/reports`   | Report a fare on a route                             |
| `POST /api/routes`    | Add a missing route together with its first fare     |
| `DELETE /api/my-data` | Delete the fares this phone reported, and its cookie |
| `GET /api/health`     | Check that the app can reach its database            |

Errors come back as a code such as `duplicate` or `daily_limit`, and the interface translates them.

## Data

The routes come from the City of Cape Town's ["Taxi Routes" open data layer](https://odp-cctegis.opendata.arcgis.com/datasets/cctegis::taxi-routes). It was the only South African metro I found with open taxi route data. `make download` saves it in `data/raw/`, which is git-ignored.

The place names were typed by hand, so [`placeNames.ts`](src/lib/routes/placeNames.ts) fixes typos (`CROOS ROADS`), joins different spellings of one place (`LEIDEN,DELFT` and `LEIDEN DELFT`), and moves notes like `(VIA PHILIPPI)` into their own field.

There is no public fare data, so the app starts with no fares. I did not fill it with invented ones. `make run-demo` uses a separate database of made-up fares, and the app then says so at the top of every page.

## Results so far

| Loading the City's data                  |       |
| ---------------------------------------- | ----: |
| Features in the source                   | 1,466 |
| Dropped: no start or end name            |    19 |
| Dropped: starts and ends at one place    |     6 |
| Dropped: duplicate drawings of one route |   354 |
| Unique routes loaded                     | 1,087 |
| Places                                   |   374 |

About a quarter of the source was the same route drawn more than once. Cleaning the names brought 577 different spellings down to 374 places.

The browser tests also found two bugs in the offline reports that I would have missed by clicking around. A report could be lost if you changed page while it was being sent, and a report whose answer never arrived could be counted twice. Now a report stays on the phone until the server answers, and the phone gives each one an id, so sending it again replaces the first copy.

Tests: 182 unit and integration tests, and 11 browser tests, including an automated accessibility check on five pages.

| Pilot with real passengers | Result      |
| -------------------------- | ----------- |
| Phones that reported       | not yet run |
| Phones that came back      | not yet run |
| Routes with a fare         | not yet run |

## Run it locally

You need Node.js 22. You do not need to install MongoDB: `make db` downloads a MongoDB server into `node_modules` and runs it.

```bash
make setup      # packages, and .env with a generated secret
make db         # in its own terminal, leave it running
make download   # Cape Town routes, about 1 MB
make load       # clean them and load them into MongoDB
make run        # http://localhost:3000
```

Other commands:

```bash
make run-demo   # the app with made-up fares and a banner
make check      # type check, lint, tests, formatting
make test-e2e   # browser tests, needs Google Chrome
make stats      # usage counts
make help       # everything else
```

| Database                   | What it is                                                |
| -------------------------- | --------------------------------------------------------- |
| `local_community_app`      | the app's database, stored in `data/mongo/` (git-ignored) |
| `local_community_app_demo` | made-up fares, recreated by `make demo`                   |
| temporary databases        | started and deleted by the tests                          |

The service worker only runs in a production build, so to try offline mode use `make build` and then `npm start`.

To put it online, follow the [deployment guide](docs/DEPLOYMENT.md) (Vercel and MongoDB Atlas).

## Tech stack

| Part        | Tool                                              |
| ----------- | ------------------------------------------------- |
| Language    | TypeScript 6 (strict) on Node.js 22               |
| App and API | Next.js 16 (App Router), React 19, CSS modules    |
| Languages   | next-intl, with type-checked message keys         |
| Database    | MongoDB with the official Node.js driver          |
| Validation  | zod                                               |
| Tests       | Vitest, mongodb-memory-server, Playwright, axe    |
| Tooling     | Make, ESLint, Prettier, exact dependency versions |

The colours are ice blue, ocean and aqua green. They live in `src/theme/tokens.ts`, and a test fails if a colour is written anywhere else or if the main text colours do not have enough contrast.

## Design decisions

- **No accounts.** A sign-up would lose most people. Instead, a phone gets a random id in a cookie when it first reports, and I store only a keyed hash of it. The cost is that clearing cookies gets around the daily limit, which I accept for a pilot.
- **As little personal information as possible**, with POPIA in mind: no names, numbers, locations or free-text comments, and a delete button.
- **A line instead of a map.** Map tiles use a lot of data. The route is a small SVG drawn from its coordinates, so it also works offline.
- **MongoDB** fits a route that carries its own list of coordinates, and reports that are simple documents. PostgreSQL would have worked too.
- **Calculate on read.** The typical fare is worked out when a page loads, not stored, so it can never be out of date. With thousands of reports per route I would store it.

## Limitations

- The City does not say how old its route data is, so some routes may no longer run.
- Many Cape Town passengers speak isiXhosa or Afrikaans, and the app does not have those yet. I started with isiZulu and English; a new language is one more file in `messages/` and an entry in the routing and language switcher.
- With only a few reports, a typical fare is a hint. The app says so.

## Next steps

- Run the pilot with the [user testing plan](docs/USER_TESTING.md) and fill in the table above.
- Add isiXhosa.
- Limit requests per IP address before opening it to the public.
- Show how the fare on a route has changed over time, once there are enough reports.

What I still need to do by hand is in [NEXT_STEPS.md](NEXT_STEPS.md).
