# Drew’s Process

Start time: approximately 10:20am
1.  Create the folders

2.  Download the files
    
3.  Read the Readme.
    
4.  Examine the sqlite tables in VSCode.
    
5.  Write the first prompt for scaffolding, tests and dev server (Prompt 1)
    
6.  Verify test endpoints in postman
    
7.  Stop the dev server in Claude Code, start dev server in mac terminal (for finer grain control and verification outside the IDE)
    
8.  Examine the code, starting with the tests
    
9.  Run more tests in postman, ensure ratings is touched
    
10.  Tell Claude I will run the dev server in my terminal.
    
11.   Before proceeding with user stories, identify weaknesses. (Prompt 2)
    
12.  Improvements made: eliminate the N+1 problem, add indexes, validate pagination input, improve pagination shape.
    
13.  Verify
    
14.   Implement stories not included in scaffolding, by year and by genre
    

Prompt 1

Consider the db folder contains two sqlite3 databases: one for movies and the other for movie ratings.  Create the scaffolding for a backend node.js/typescript API using the Repository pattern.  The database will be SQLite3.  Include simple unit tests in the scaffolding.  Run and fix the tests and await further instructions.  Make sure the setup the local dev server so I can hit api's in postman.

Prompt 2

Before proceeding with user stories, identify weaknesses or make suggestions for scalability or other improvements, but don't change anything.


# Movie API

Backend API on top of two SQLite databases (`movies.db`, `ratings.db`) using the Repository pattern.
TypeScript + Express + better-sqlite3 + zod.

## Setup

```bash
npm install
cp .env.example .env
```

## Run

```bash
npm run dev        # tsx watch, auto-reload
npm start          # node dist/src/server.js (run `npm run build` first)
npm run typecheck  # tsc --noEmit
npm test           # jest
```

Server listens on `http://localhost:3000` by default. On first start the server runs `ensureIndexes`, which adds indexes on `movies.imdbId`, `movies.releaseDate`, and `ratings.movieId` (idempotent — no-ops on subsequent runs).

## API

Base URL: `http://localhost:3000`

All list endpoints share the same paged response shape:

```jsonc
{
  "page": 1,
  "pageSize": 50,
  "total": 137,
  "totalPages": 3,
  "data": [ /* MovieListItem[] */ ]
}
```

A `MovieListItem` is:

```jsonc
{
  "imdbId": "tt0094675",
  "title": "Ariel",
  "genres": [{ "id": 18, "name": "Drama" }, { "id": 80, "name": "Crime" }],
  "releaseDate": "1988-10-21",
  "budget": "$0"
}
```

---

### Health

```
GET /health
```

```bash
curl http://localhost:3000/health
```

```json
{ "status": "ok" }
```

---

### List All Movies

Paginated list, 50 movies per page.

```
GET /movies?page=<int>
```

| Param  | In    | Type | Required | Default | Notes                       |
| ------ | ----- | ---- | -------- | ------- | --------------------------- |
| `page` | query | int  | no       | `1`     | Positive integer            |

**Example**

```bash
curl 'http://localhost:3000/movies?page=2'
```

```jsonc
{
  "page": 2,
  "pageSize": 50,
  "total": 45430,
  "totalPages": 909,
  "data": [
    {
      "imdbId": "tt0430051",
      "title": "The Elementary Particles",
      "genres": [{ "id": 18, "name": "Drama" }, { "id": 10749, "name": "Romance" }],
      "releaseDate": "2006-02-10",
      "budget": "$6,000,000"
    }
    // ... 49 more
  ]
}
```

---

### Movie Details

Single movie by IMDb id, with average rating joined from `ratings.db`.

```
GET /movies/:imdbId
```

| Param    | In   | Type   | Notes                          |
| -------- | ---- | ------ | ------------------------------ |
| `imdbId` | path | string | Must match `/^tt\d{6,10}$/`    |

**Example**

```bash
curl http://localhost:3000/movies/tt0094675
```

```jsonc
{
  "imdbId": "tt0094675",
  "title": "Ariel",
  "description": "Taisto Kasurinen is a Finnish coal miner ...",
  "releaseDate": "1988-10-21",
  "budget": "$0",
  "runtime": 69,
  "averageRating": 3.4018691588785046,
  "genres": [{ "id": 18, "name": "Drama" }, { "id": 80, "name": "Crime" }],
  "originalLanguage": null,
  "productionCompanies": [
    { "name": "Villealfa Filmproduction Oy", "id": 2303 },
    { "name": "Finnish Film Foundation", "id": 2396 }
  ]
}
```

- Returns `404` with `{ "error": "Movie not found" }` if the id is well-formed but absent.
- `averageRating` is `null` when no ratings exist for the movie.

---

### Movies By Year

All movies released in a given year, paginated, sorted chronologically.

```
GET /movies/year/:year?page=<int>&order=<asc|desc>
```

| Param   | In    | Type | Required | Default | Notes                                     |
| ------- | ----- | ---- | -------- | ------- | ----------------------------------------- |
| `year`  | path  | int  | yes      | —       | 1800–2100                                 |
| `page`  | query | int  | no       | `1`     | Positive integer                          |
| `order` | query | enum | no       | `asc`   | `asc` (chronological) or `desc` (newest first) |

**Examples**

```bash
# Ascending (default)
curl 'http://localhost:3000/movies/year/1995'

# Descending
curl 'http://localhost:3000/movies/year/1995?order=desc&page=1'
```

```jsonc
{
  "page": 1,
  "pageSize": 50,
  "total": 213,
  "totalPages": 5,
  "data": [
    {
      "imdbId": "tt0112641",
      "title": "Casino",
      "genres": [{ "id": 18, "name": "Drama" }, { "id": 80, "name": "Crime" }],
      "releaseDate": "1995-11-22",
      "budget": "$52,000,000"
    }
    // ... 49 more
  ]
}
```

Years with no movies return `200` with `total: 0`, `totalPages: 0`, and an empty `data` array.

---

### Movies By Genre

All movies tagged with a given genre, paginated. Matching is **case-insensitive** against the `name` field inside each movie's genres array.

```
GET /movies/genre/:genre?page=<int>
```

| Param   | In    | Type   | Required | Default | Notes                                |
| ------- | ----- | ------ | -------- | ------- | ------------------------------------ |
| `genre` | path  | string | yes      | —       | Trimmed, 1–50 chars, URL-encoded     |
| `page`  | query | int    | no       | `1`     | Positive integer                     |

**Examples**

```bash
curl 'http://localhost:3000/movies/genre/Drama'
curl 'http://localhost:3000/movies/genre/drama'                      # same result
curl 'http://localhost:3000/movies/genre/Science%20Fiction?page=2'   # multi-word
```

```jsonc
{
  "page": 1,
  "pageSize": 50,
  "total": 5288,
  "totalPages": 106,
  "data": [
    {
      "imdbId": "tt0094675",
      "title": "Ariel",
      "genres": [{ "id": 18, "name": "Drama" }, { "id": 80, "name": "Crime" }],
      "releaseDate": "1988-10-21",
      "budget": "$0"
    }
    // ... 49 more
  ]
}
```

Unknown genres return `200` with `total: 0`, `totalPages: 0`, and an empty `data` array.

---

## Error responses

| Status | When                                              | Body                                                                     |
| ------ | ------------------------------------------------- | ------------------------------------------------------------------------ |
| `400`  | Validation failed (bad `page`, `year`, `order`, `imdbId`, `genre`) | `{ "error": "Validation failed", "details": { /* zod flatten */ } }`     |
| `404`  | Unknown resource (movie not found, no route match) | `{ "error": "Movie not found" }` or `{ "error": "Not found" }`           |
| `500`  | Unhandled error                                   | `{ "error": "<message>" }` (logged server-side)                          |

Examples that return `400`:

```bash
curl -i 'http://localhost:3000/movies?page=abc'             # page not an int
curl -i 'http://localhost:3000/movies?page=0'               # page not positive
curl -i 'http://localhost:3000/movies/xyz'                  # imdbId format
curl -i 'http://localhost:3000/movies/year/3000'            # year out of range
curl -i 'http://localhost:3000/movies/year/2000?order=foo'  # bad sort order
curl -i 'http://localhost:3000/movies/genre/%20'            # whitespace-only genre
```

## Configuration

Environment (see `.env.example`):

| Var                | Default            | Purpose                          |
| ------------------ | ------------------ | -------------------------------- |
| `PORT`             | `3000`             | HTTP port                        |
| `MOVIES_DB_PATH`   | `./db/movies.db`   | Path to movies SQLite file       |
| `RATINGS_DB_PATH`  | `./db/ratings.db`  | Path to ratings SQLite file      |
| `NODE_ENV`         | `development`      |                                  |

## Layout

```
src/
  config/         12-factor config via env
  db/             SQLite connection factory + ensureIndexes
  repositories/   Data access (Repository pattern)
  services/       Business logic
  controllers/    HTTP -> service glue
  routes/         Express routers
  middleware/     validate (zod) + errorHandler
  schemas/        zod request schemas + inferred types
  types/          Domain models
  app.ts          App factory (DI for tests)
  server.ts       Bootstraps connections + listens
tests/
  helpers/        In-memory DB builders
  db/             connection + ensureIndexes tests
  middleware/     validate middleware tests
  repositories/   Unit tests
  services/       Unit tests
  routes/         Supertest integration tests
```
