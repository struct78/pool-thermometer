import {
  UnauthorizedError,
  ValidationError,
} from "../errors/application-errors"
import type { IdGeneratorPort } from "../ports/id-generator-port"
import type { TemperatureCache } from "../ports/temperature-cache"
import type { TemperatureRepository } from "../ports/temperature-repository"
import type { TemperatureUpdatePublisher } from "../ports/temperature-update-publisher"
import type { TimePort } from "../ports/time-port"

export interface RecordTemperatureCommand {
  providedApiKey: string | undefined
  temperature: unknown
}

export class RecordTemperature {
  constructor(
    private readonly repository: TemperatureRepository,
    private readonly cache: TemperatureCache,
    private readonly timePort: TimePort,
    private readonly idGenerator: IdGeneratorPort,
    private readonly updatePublisher: TemperatureUpdatePublisher,
    private readonly expectedApiKey: string,
  ) {}

  async execute(command: RecordTemperatureCommand): Promise<void> {
    if (command.providedApiKey !== this.expectedApiKey) {
      throw new UnauthorizedError("Unauthorized")
    }

    const parsedTemperature = Number.parseFloat(String(command.temperature))

    if (!Number.isFinite(parsedTemperature)) {
      throw new ValidationError("Invalid temperature")
    }

    const now = this.timePort.now()

    await this.repository.recordMeasurement({
      temperature: parsedTemperature,
      date: now,
      historyId: this.idGenerator.nextId(),
    })

    const latest = {
      id: "current",
      temperature: parsedTemperature,
      date: now,
    }

    await this.cache.setLatest(latest)
    this.updatePublisher.publishLatest(latest)
  }
}
