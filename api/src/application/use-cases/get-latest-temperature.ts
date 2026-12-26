import { NotFoundError } from "../errors/application-errors"
import type { TemperatureCache } from "../ports/temperature-cache"
import type { TemperatureRepository } from "../ports/temperature-repository"

export class GetLatestTemperature {
  constructor(
    private readonly repository: TemperatureRepository,
    private readonly cache: TemperatureCache,
  ) {}

  async execute() {
    const cached = await this.cache.getLatest()

    if (cached) {
      return cached
    }

    const latest = await this.repository.getLatest()

    if (!latest) {
      throw new NotFoundError("No temperature has been recorded yet")
    }

    await this.cache.setLatest(latest)

    return latest
  }
}
