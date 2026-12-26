import type { TemperatureReading } from "../../domain/temperature-reading"

export interface TemperatureCache {
  getLatest(): Promise<TemperatureReading | null>
  setLatest(reading: TemperatureReading): Promise<void>
}
