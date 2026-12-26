# Railway Monorepo Setup

Railway does not infer multiple deployable services from folder names alone.
Create two Railway services from this repository and set each service Root Directory:

1. API service root directory: `infrastructure`
2. Web app service root directory: `app`

Each folder contains its own `railway.json` with build/start commands.

## Required variables

### API service (`infrastructure`)

- `DATABASE_URL`
- `WRITE_API_KEY`
- `CORS_ORIGIN` (optional)
- `PORT` (Railway sets this automatically)

### App service (`app`)

- `NEXT_PUBLIC_API_BASE_URL` (e.g. `https://your-api-service.up.railway.app`)
- `NEXT_PUBLIC_API_WS_URL` (optional; defaults to `${NEXT_PUBLIC_API_BASE_URL}` with `/ws` and ws protocol)
- `PORT` (Railway sets this automatically)

## Domain wiring

After deploy, set your custom domains and update:

- `NEXT_PUBLIC_API_BASE_URL` to API domain
- `NEXT_PUBLIC_API_WS_URL` if websocket domain/path differs
- Arduino credentials `API_GATEWAY_ENDPOINT` to API host and path `/arduino/write`
