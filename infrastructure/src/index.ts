import { createServer } from "http";
import { Pool } from "pg";
import { PostgresTemperatureRepository } from "./adapters/db/postgres-temperature-repository";
import { HttpApiApp } from "./adapters/http/create-app";
import { WebSocketTemperatureGateway } from "./adapters/http/websocket-temperature-gateway";
import { GetLatestTemperature } from "./application/use-cases/get-latest-temperature";
import { HealthCheck } from "./application/use-cases/health-check";
import { RecordTemperature } from "./application/use-cases/record-temperature";
import { CryptoIdGenerator } from "./infrastructure/crypto-id-generator";
import { EnvironmentConfigProvider } from "./infrastructure/config";
import { SystemTime } from "./infrastructure/system-time";

const config = new EnvironmentConfigProvider().load();

const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.isProduction ? { rejectUnauthorized: false } : false,
});

const repository = new PostgresTemperatureRepository(pool);
const webSocketGateway = new WebSocketTemperatureGateway("/ws");

const app = new HttpApiApp({
  corsOrigin: config.corsOrigin,
  healthCheck: new HealthCheck(repository),
  getLatestTemperature: new GetLatestTemperature(repository),
  recordTemperature: new RecordTemperature(
    repository,
    new SystemTime(),
    new CryptoIdGenerator(),
    webSocketGateway,
    config.writeApiKey,
  ),
}).create();

const httpServer = createServer(app);
webSocketGateway.register(httpServer);

httpServer.listen(config.port, () => {
  console.log(`Temperature API listening on port ${config.port}`);
});
