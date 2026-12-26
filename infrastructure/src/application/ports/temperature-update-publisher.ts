import type { TemperatureReading } from "../../domain/temperature-reading";

export interface TemperatureUpdatePublisher {
  publishLatest(reading: TemperatureReading): void;
}
