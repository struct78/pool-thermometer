import type { TemperatureRepository } from "../ports/temperature-repository";

export class HealthCheck {
  constructor(private readonly repository: TemperatureRepository) {}

  async execute() {
    await this.repository.ping();
    return { ok: true };
  }
}
