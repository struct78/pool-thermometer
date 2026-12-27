import { createServer } from "http"
import { Pool } from "pg"
import { InMemoryTemperatureCache } from "./adapters/cache/in-memory-temperature-cache"
import { RedisTemperatureCache } from "./adapters/cache/redis-temperature-cache"
import { PostgresTemperatureRepository } from "./adapters/db/postgres-temperature-repository"
import { AlexaSkillRouter } from "./adapters/http/alexa-skill-router"
import { HttpApiApp } from "./adapters/http/create-app"
import { WebSocketTemperatureGateway } from "./adapters/http/websocket-temperature-gateway"
import { GetLatestTemperature } from "./application/use-cases/get-latest-temperature"
import { GetTemperatureHistory } from "./application/use-cases/get-temperature-history"
import { HealthCheck } from "./application/use-cases/health-check"
import { RecordTemperature } from "./application/use-cases/record-temperature"
import { EnvironmentConfigProvider } from "./infrastructure/config"
import { SystemTime } from "./infrastructure/system-time"

const config = new EnvironmentConfigProvider().load()

const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.isProduction ? { rejectUnauthorized: false } : false,
})

const repository = new PostgresTemperatureRepository(pool)
const cache = config.redisUrl
  ? RedisTemperatureCache.create(config.redisUrl)
  : new InMemoryTemperatureCache()
const webSocketGateway = new WebSocketTemperatureGateway(cache, "/ws")
const getLatestTemperature = new GetLatestTemperature(repository, cache)
const timePort = new SystemTime()
const getTemperatureHistory = new GetTemperatureHistory(repository, timePort)
const alexaSkillRouter = new AlexaSkillRouter({
  getLatestTemperature,
  timePort,
  endpointPath: config.alexaEndpointPath,
  skillId: config.alexaSkillId,
  verifySignature: config.alexaVerifySignature,
})

const app = new HttpApiApp({
  corsOrigin: config.corsOrigin,
  healthCheck: new HealthCheck(repository),
  getLatestTemperature,
  getTemperatureHistory,
  recordTemperature: new RecordTemperature(
    repository,
    cache,
    timePort,
    webSocketGateway,
    config.writeApiKey,
  ),
  alexaSkillRouter,
}).create()

const httpServer = createServer(app)
webSocketGateway.register(httpServer)

httpServer.listen(config.port, () => {
  console.log(`Temperature API listening on port ${config.port}`)
})
