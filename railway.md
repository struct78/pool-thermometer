# Railway Monorepo Setup

This repository now uses Railway Infrastructure as Code (IaC) in `.railway/railway.ts`.

The services use monorepo-root builds in IaC so Railway can see the root `pnpm-lock.yaml`:

1. API service: `rootDirectory: "."` with `pnpm --filter ./infrastructure ...`
2. Web app service: `rootDirectory: "."` with `pnpm --filter ./app ...`

This is the replacement for deprecated Config as Code (`railway.json` / `railway.toml`).

## Required variables

### API service (`infrastructure`)

- `DATABASE_URL` (wired from Railway Postgres in IaC)
- `REDIS_URL` (wired from Railway Redis in IaC)
- `WRITE_API_KEY`
- `CORS_ORIGIN` (optional)
- `ALEXA_SKILL_ID` (set in Railway and preserve in IaC)
- `ALEXA_ENDPOINT_PATH` (default `/alexa`)
- `ALEXA_VERIFY_SIGNATURE` (default `true`)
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

For this project, map these domains to the web service (`temperature-web`) in Railway dashboard:

- `canwegointhepool.com`
- `www.canwegointhepool.com`

### Route 53 cutover from AWS hosting

1. In Railway dashboard, open `temperature-web` and add both custom domains.
2. Copy the required DNS records Railway shows for verification/routing.
3. In Route 53 hosted zone for `canwegointhepool.com`, update records:

   - Apex `A`/`ALIAS` for `canwegointhepool.com` to the Railway target shown.
   - `CNAME` for `www` to the Railway target shown.

4. Remove old records that point to previous AWS hosting only after Railway cert/domain status is healthy.
5. Keep DNS TTL low (for example 60s) during migration, then raise it after cutover stabilizes.
6. Run `railway config pull` if you want local config parity with current Railway state.

## Alexa setup

1. Keep the Alexa webhook on the API service, not the Next.js web service.
2. Set an HTTPS domain for `temperature-api` (Railway domain or custom domain).
3. Configure skill endpoint in Alexa Developer Console to:

   - `https://<temperature-api-domain>/alexa`

4. In Railway variables for `temperature-api`, set:

   - `ALEXA_SKILL_ID`
   - `ALEXA_ENDPOINT_PATH` (if not `/alexa`)
   - `ALEXA_VERIFY_SIGNATURE=true`

5. Ensure your API code validates Alexa request signature and timestamp before processing requests.
