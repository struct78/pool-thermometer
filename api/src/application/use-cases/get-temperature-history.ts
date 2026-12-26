import { ValidationError } from "../errors/application-errors"
import type { TemperatureRepository } from "../ports/temperature-repository"
import type { TimePort } from "../ports/time-port"

const DAY_IN_MS = 24 * 60 * 60 * 1000

export class GetTemperatureHistory {
  constructor(
    private readonly repository: TemperatureRepository,
    private readonly timePort: TimePort,
  ) {}

  async execute(days: number) {
    if (!Number.isInteger(days) || days < 1) {
      throw new ValidationError("days must be a positive integer")
    }

    const now = this.timePort.now()
    const since = now - days * DAY_IN_MS
    return this.repository.getSince(since)
  }
}
