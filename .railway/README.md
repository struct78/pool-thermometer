# Railway Infrastructure as Code

This project uses Railway IaC with a single monorepo file:

- `.railway/railway.ts`

## Commands

```bash
railway login
railway link
railway config plan
railway config apply
```

## Notes

- Root directories are set in IaC via `github(..., { rootDirectory: "..." })`.
- `railway.json` files are deprecated and should be removed only after cutover.
- Alexa endpoint should target the API service domain (for example `/alexa`), not the web app service.
- Configure `ALEXA_SKILL_ID` in Railway variables before enabling production traffic.
- IaC uses monorepo-root builds with `pnpm --filter ./infrastructure ...` and `pnpm --filter ./app ...` so Railway can use the root `pnpm-lock.yaml`.
