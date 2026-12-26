import { NotFoundError } from "../errors/application-errors";
import type { TemperatureRepository } from "../ports/temperature-repository";

export class GetLatestTemperature {
  constructor(private readonly repository: TemperatureRepository) {}

  async execute() {
    const latest = await this.repository.getLatest();

    if (!latest) {
      throw new NotFoundError("No temperature has been recorded yet");
    }

    return latest;
  }
}
