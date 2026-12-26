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
    build: "pnpm --filter ./api run build",
    start: "pnpm --filter ./api run start",
    healthcheck: "/health",
    replicas: {
      "asia-southeast1-eqsg3a": 1,
    },
    env: {
      DATABASE_URL: database.env.DATABASE_URL,
      REDIS_URL: cache.env.REDIS_URL,
      NIXPACKS_NODE_VERSION: "26",
      ALEXA_SKILL_ID: preserve(),
      ALEXA_ENDPOINT_PATH: "/alexa",
      ALEXA_VERIFY_SIGNATURE: "true",
      WRITE_API_KEY: preserve(),
    },
  })

  const web = service("temperature-web", {
    source: github("struct78/pool-thermometer", {
      rootDirectory: ".",
      branch: "feat/railway-migration",
    }),
    build: "pnpm --filter ./web run build",
    start: "pnpm --filter ./web exec next start -H 0.0.0.0 -p $PORT",
    replicas: {
      "asia-southeast1-eqsg3a": 1,
    },
    env: {
      NIXPACKS_NODE_VERSION: "26",
      NEXT_PUBLIC_API_BASE_URL: preserve(),
      NEXT_PUBLIC_API_WS_URL: preserve(),
    },
  })

  return project("pool-thermometer", {
    resources: [database, cache, api, web],
  })
})
