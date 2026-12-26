import assert from "node:assert/strict"
import test from "node:test"
import {
  UnauthorizedError,
  ValidationError,
} from "../../src/application/errors/application-errors"
import type { TemperatureCache } from "../../src/application/ports/temperature-cache"
import type { TemperatureRepository } from "../../src/application/ports/temperature-repository"
import type { TemperatureUpdatePublisher } from "../../src/application/ports/temperature-update-publisher"
import { RecordTemperature } from "../../src/application/use-cases/record-temperature"
import type { TemperatureReading } from "../../src/domain/temperature-reading"

class FakeRepository implements TemperatureRepository {
  public lastRecorded:
    | {
        date: number
        historyId: string
        temperature: number
      }
    | undefined

  async ping(): Promise<void> {}

  async getLatest() {
    return null
  }

  async recordMeasurement(measurement: {
    date: number
    historyId: string
    temperature: number
  }): Promise<void> {
    this.lastRecorded = measurement
  }
}

class FakeUpdatePublisher implements TemperatureUpdatePublisher {
  public latestPublished: TemperatureReading | undefined

  publishLatest(reading: TemperatureReading): void {
    this.latestPublished = reading
  }
}

class FakeCache implements TemperatureCache {
  public latest: TemperatureReading | null = null

  async getLatest(): Promise<TemperatureReading | null> {
    return this.latest
  }

  async setLatest(reading: TemperatureReading): Promise<void> {
    this.latest = reading
  }
}

test("records a valid temperature with generated id and current time", async () => {
  const repository = new FakeRepository()
  const cache = new FakeCache()
  const publisher = new FakeUpdatePublisher()
  const useCase = new RecordTemperature(
    repository,
    cache,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    publisher,
    "expected-key",
  )

  await useCase.execute({
    providedApiKey: "expected-key",
    temperature: "26.5",
  })

  assert.deepEqual(repository.lastRecorded, {
    date: 1700000000000,
    historyId: "history-1",
    temperature: 26.5,
  })

  assert.deepEqual(publisher.latestPublished, {
    id: "current",
    date: 1700000000000,
    temperature: 26.5,
  })

  assert.deepEqual(cache.latest, {
    id: "current",
    date: 1700000000000,
    temperature: 26.5,
  })
})

test("rejects invalid api key", async () => {
  const repository = new FakeRepository()
  const cache = new FakeCache()
  const publisher = new FakeUpdatePublisher()
  const useCase = new RecordTemperature(
    repository,
    cache,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    publisher,
    "expected-key",
  )

  await assert.rejects(
    useCase.execute({
      providedApiKey: "wrong-key",
      temperature: "26.5",
    }),
    UnauthorizedError,
  )
})

test("rejects invalid temperature", async () => {
  const repository = new FakeRepository()
  const cache = new FakeCache()
  const publisher = new FakeUpdatePublisher()
  const useCase = new RecordTemperature(
    repository,
    cache,
    { now: () => 1700000000000 },
    { nextId: () => "history-1" },
    publisher,
    "expected-key",
  )

  await assert.rejects(
    useCase.execute({
      providedApiKey: "expected-key",
      temperature: "not-a-number",
    }),
    ValidationError,
  )
})
