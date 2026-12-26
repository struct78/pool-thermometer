import {
  defineRailway,
  github,
  postgres,
  preserve,
  project,
  redis,
  service,
} from "railway/iac"

export default defineRailway(() => {
  const database = postgres("postgres")
  const cache = redis("redis")

  const api = service("temperature-api", {
    source: github("struct78/pool-thermometer", {
      rootDirectory: ".",
      branch: "feat/railway-migration",
    }),
    build: "pnpm --filter ./infrastructure run build",
    start: "pnpm --filter ./infrastructure run start",
    healthcheck: "/health",
    replicas: {
      "asia-southeast1-eqsg3a": 1,
    },
    env: {
      DATABASE_URL: database.env.DATABASE_URL,
      REDIS_URL: cache.env.REDIS_URL,
      ALEXA_SKILL_ID: preserve(),
      ALEXA_ENDPOINT_PATH: "/alexa",
      ALEXA_VERIFY_SIGNATURE: "true",
    },
  })

  const web = service("temperature-web", {
    source: github("struct78/pool-thermometer", {
      rootDirectory: ".",
      branch: "feat/railway-migration",
    }),
    build: "pnpm --filter ./app run build",
    start: "pnpm --filter ./app run start -- -H 0.0.0.0 -p $PORT",
    replicas: {
      "asia-southeast1-eqsg3a": 1,
    },
  })

  return project("pool-thermometer", {
    resources: [database, cache, api, web],
  })
})
