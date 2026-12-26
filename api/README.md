# Railway API Service

This folder now contains the backend API service that replaces the old AWS CDK stack.

## What this service does

- `GET /app/read` returns the latest pool temperature entry.
- `GET /app/history/30d` returns temperature history for the last 30 days.
- `POST /arduino/write` stores a new reading in the append-only history table.
- `GET /ws` upgrades to a WebSocket stream for live temperature updates.
- `POST /alexa` handles Alexa skill requests.
- `GET /health` checks API + database connectivity.

Latest temperature reads use a write-through cache strategy:

- writes persist to Postgres and update cache
- reads prefer cache and only hit Postgres on cache miss
- websocket clients are primed from cache

## Environment variables

Copy `.env.example` to `.env` for local development:

```bash
cp .env.example .env
```

Required values:

- `DATABASE_URL`: Railway Postgres connection string.
- `REDIS_URL`: Railway Redis connection string.
- `WRITE_API_KEY`: Shared secret used by the Arduino via `x-api-key`.

Optional values:

- `PORT`: Defaults to `3001`.
- `CORS_ORIGIN`: Defaults to `*`.
- `ALEXA_SKILL_ID`: Enables Alexa skill-id validation when set.
- `ALEXA_ENDPOINT_PATH`: Defaults to `/alexa`.
- `ALEXA_VERIFY_SIGNATURE`: Defaults to `true` and should remain enabled in production.

## Local development

```bash
pnpm install
pnpm dev
```

## Database setup

Run the SQL in `sql/init.sql` against your Railway Postgres instance:

```sql
CREATE TABLE IF NOT EXISTS temperature_history (
	id BIGSERIAL PRIMARY KEY,
	temperature DOUBLE PRECISION NOT NULL,
	date BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_temperature_history_date
	ON temperature_history (date DESC);
```

## Railway deployment

`railway.json` is configured to:

- build with `pnpm run build`
- start with `pnpm run start`
- run health checks on `/health`
