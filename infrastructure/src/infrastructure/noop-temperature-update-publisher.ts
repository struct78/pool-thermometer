import type { TemperatureUpdatePublisher } from "../application/ports/temperature-update-publisher";
import type { TemperatureReading } from "../domain/temperature-reading";

export class NoopTemperatureUpdatePublisher implements TemperatureUpdatePublisher {
  publishLatest(_reading: TemperatureReading): void {
    // Intentionally empty to support test and local composition scenarios.
  }
}
