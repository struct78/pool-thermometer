import type { TemperatureCache } from "../../application/ports/temperature-cache"
import type { TemperatureReading } from "../../domain/temperature-reading"

export class InMemoryTemperatureCache implements TemperatureCache {
  private latest: TemperatureReading | null = null

  async getLatest(): Promise<TemperatureReading | null> {
    return this.latest
  }

  async setLatest(reading: TemperatureReading): Promise<void> {
    this.latest = reading
  }
}
