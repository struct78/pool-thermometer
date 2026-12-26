# Railway Monorepo Setup

This repository now uses Railway Infrastructure as Code (IaC) in `.railway/railway.ts`.

The root directories are declared in IaC:

1. API service: `rootDirectory: "infrastructure"`
2. Web app service: `rootDirectory: "app"`

This is the replacement for deprecated Config as Code (`railway.json` / `railway.toml`).

## Required variables

### API service (`infrastructure`)

- `DATABASE_URL` (wired from Railway Postgres in IaC)
- `WRITE_API_KEY`
- `CORS_ORIGIN` (optional)
- `PORT` (Railway sets this automatically)

### App service (`app`)

- `NEXT_PUBLIC_API_BASE_URL` (e.g. `https://your-api-service.up.railway.app`)
- `NEXT_PUBLIC_API_WS_URL` (optional; defaults to `${NEXT_PUBLIC_API_BASE_URL}` with `/ws` and ws protocol)
- `PORT` (Railway sets this automatically)

## Migration / cutover steps

1. `railway login`
2. `railway link`
3. `railway config plan`
4. If Railway reports Config as Code ownership, run `railway config migrate cutover`
5. `railway config plan`
6. `railway config apply`
7. After cutover is complete, remove old per-service `railway.json` files

## Domain wiring

After deploy, set your custom domains and update:

- `NEXT_PUBLIC_API_BASE_URL` to API domain
- `NEXT_PUBLIC_API_WS_URL` if websocket domain/path differs
- Arduino credentials `API_GATEWAY_ENDPOINT` to API host and path `/arduino/write`
