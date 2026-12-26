import { defineRailway, github, postgres, project, service } from "railway/iac";

export default defineRailway(() => {
  const database = postgres("postgres");

  const api = service("temperature-api", {
    source: github("struct78/iot-pool-temperature-sensor", {
      rootDirectory: "infrastructure",
    }),
    build: "pnpm run build",
    start: "pnpm run start",
    healthcheck: "/health",
    env: {
      DATABASE_URL: database.env.DATABASE_URL,
    },
  });

  const web = service("temperature-web", {
    source: github("struct78/iot-pool-temperature-sensor", {
      rootDirectory: "app",
    }),
    build: "pnpm run build",
    start: "pnpm run start -- -H 0.0.0.0 -p $PORT",
  });

  return project("iot-pool-temperature-sensor", {
    resources: [database, api, web],
  });
});
