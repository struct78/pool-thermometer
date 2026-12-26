import type {
  TemperatureMeasurement,
  TemperatureReading,
} from "../../domain/temperature-reading"

export interface TemperatureRepository {
  ping(): Promise<void>
  getLatest(): Promise<TemperatureReading | null>
  getSince(since: number): Promise<TemperatureReading[]>
  recordMeasurement(measurement: TemperatureMeasurement): Promise<void>
}
