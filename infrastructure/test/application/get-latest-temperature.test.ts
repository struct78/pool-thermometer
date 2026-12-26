import assert from "node:assert/strict";
import test from "node:test";
import { NotFoundError } from "../../src/application/errors/application-errors";
import type { TemperatureRepository } from "../../src/application/ports/temperature-repository";
import { GetLatestTemperature } from "../../src/application/use-cases/get-latest-temperature";
import type { TemperatureReading } from "../../src/domain/temperature-reading";

class FakeRepository implements TemperatureRepository {
  constructor(private readonly latest: TemperatureReading | null) {}

  async ping(): Promise<void> {}

  async getLatest(): Promise<TemperatureReading | null> {
    return this.latest;
  }

  async recordMeasurement(): Promise<void> {}
}

test("returns latest reading", async () => {
  const useCase = new GetLatestTemperature(
    new FakeRepository({
      id: "current",
      temperature: 25.2,
      date: 1700000000000,
    }),
  );

  const latest = await useCase.execute();

  assert.deepEqual(latest, {
    id: "current",
    temperature: 25.2,
    date: 1700000000000,
  });
});

test("throws not found when no reading exists", async () => {
  const useCase = new GetLatestTemperature(new FakeRepository(null));

  await assert.rejects(useCase.execute(), NotFoundError);
});
