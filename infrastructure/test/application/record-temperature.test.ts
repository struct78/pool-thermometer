import assert from "node:assert/strict";
import test from "node:test";
import { UnauthorizedError, ValidationError } from "../../src/application/errors/application-errors";
import type { TemperatureRepository } from "../../src/application/ports/temperature-repository";
import { RecordTemperature } from "../../src/application/use-cases/record-temperature";

class FakeRepository implements TemperatureRepository {
  public lastRecorded:
    | {
        date: number;
        historyId: string;
        temperature: number;
      }
    | undefined;

  async ping(): Promise<void> {}

  async getLatest() {
    return null;
  }

  async recordMeasurement(measurement: {
    date: number;
    historyId: string;
    temperature: number;
  }): Promise<void> {
    this.lastRecorded = measurement;
  }
}

test("records a valid temperature with generated id and current time", async () => {
  const repository = new FakeRepository();
  const useCase = new RecordTemperature(
    repository,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    "expected-key",
  );

  await useCase.execute({
    providedApiKey: "expected-key",
    temperature: "26.5",
  });

  assert.deepEqual(repository.lastRecorded, {
    date: 1700000000000,
    historyId: "history-1",
    temperature: 26.5,
  });
});

test("rejects invalid api key", async () => {
  const repository = new FakeRepository();
  const useCase = new RecordTemperature(
    repository,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    "expected-key",
  );

  await assert.rejects(
    useCase.execute({
      providedApiKey: "wrong-key",
      temperature: "26.5",
    }),
    UnauthorizedError,
  );
});

test("rejects invalid temperature", async () => {
  const repository = new FakeRepository();
  const useCase = new RecordTemperature(
    repository,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    "expected-key",
  );

  await assert.rejects(
    useCase.execute({
      providedApiKey: "expected-key",
      temperature: "not-a-number",
    }),
    ValidationError,
  );
});
