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
