import cors from "cors"
import express from "express"
import {
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../../application/errors/application-errors"
import { GetTemperatureHistory } from "../../application/use-cases/get-temperature-history"
import { GetLatestTemperature } from "../../application/use-cases/get-latest-temperature"
import { HealthCheck } from "../../application/use-cases/health-check"
import { RecordTemperature } from "../../application/use-cases/record-temperature"
import { AlexaSkillRouter } from "./alexa-skill-router"

export interface HttpApiDependencies {
  healthCheck: HealthCheck
  getLatestTemperature: GetLatestTemperature
  getTemperatureHistory: GetTemperatureHistory
  recordTemperature: RecordTemperature
  alexaSkillRouter: AlexaSkillRouter
  corsOrigin: string
}

export class HttpApiApp {
  constructor(private readonly dependencies: HttpApiDependencies) {}

  create() {
    const app = express()

    app.use(
      cors({
        origin: this.dependencies.corsOrigin,
      }),
    )

    app.use(express.json())
    this.dependencies.alexaSkillRouter.register(app)

    app.get("/health", async (_req, res) => {
      try {
        const output = await this.dependencies.healthCheck.execute()
        return res.status(200).json(output)
      } catch (error) {
        console.error(error)
        return res.status(500).json({ ok: false })
      }
    })

    app.get("/app/read", async (_req, res) => {
      try {
        const latest = await this.dependencies.getLatestTemperature.execute()
        return res.status(200).json(latest)
      } catch (error) {
        if (error instanceof NotFoundError) {
          return res.status(404).json({ error: error.message })
        }

        console.error(error)
        return res.status(500).json({ error: "Failed to load temperature" })
      }
    })

    app.get("/app/history/30d", async (_req, res) => {
      try {
        const history =
          await this.dependencies.getTemperatureHistory.execute(30)
        return res.status(200).json(history)
      } catch (error) {
        if (error instanceof ValidationError) {
          return res.status(400).json({ error: error.message })
        }

        console.error(error)
        return res
          .status(500)
          .json({ error: "Failed to load temperature history" })
      }
    })

    app.post("/arduino/write", async (req, res) => {
      try {
        await this.dependencies.recordTemperature.execute({
          providedApiKey: req.header("x-api-key"),
          temperature: req.body?.temperature,
        })

        return res.status(200).json({ success: true })
      } catch (error) {
        if (error instanceof UnauthorizedError) {
          return res.status(401).json({ success: false, error: error.message })
        }

        if (error instanceof ValidationError) {
          return res.status(400).json({ success: false, error: error.message })
        }

        console.error(error)
        return res
          .status(500)
          .json({ success: false, error: "Failed to write temperature" })
      }
    })

    return app
  }
}
