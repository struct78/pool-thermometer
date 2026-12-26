import type {
  TemperatureMeasurement,
  TemperatureReading,
} from "../../domain/temperature-reading"

export interface TemperatureRepository {
  ping(): Promise<void>
  getLatest(): Promise<TemperatureReading | null>
  recordMeasurement(measurement: TemperatureMeasurement): Promise<void>
}
