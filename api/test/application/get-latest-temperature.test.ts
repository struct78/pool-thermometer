import assert from "node:assert/strict"
import test from "node:test"
import { NotFoundError } from "../../src/application/errors/application-errors"
import type { TemperatureCache } from "../../src/application/ports/temperature-cache"
import type { TemperatureRepository } from "../../src/application/ports/temperature-repository"
import { GetLatestTemperature } from "../../src/application/use-cases/get-latest-temperature"
import type { TemperatureReading } from "../../src/domain/temperature-reading"

class FakeRepository implements TemperatureRepository {
  public getLatestCalls = 0

  constructor(private readonly latest: TemperatureReading | null) {}

  async ping(): Promise<void> {}

  async getLatest(): Promise<TemperatureReading | null> {
    this.getLatestCalls += 1
    return this.latest
  }

  async getSince(): Promise<TemperatureReading[]> {
    return []
  }

  async recordMeasurement(): Promise<void> {}
}

class FakeCache implements TemperatureCache {
  public setLatestCalls = 0

  constructor(private latest: TemperatureReading | null) {}

  async getLatest(): Promise<TemperatureReading | null> {
    return this.latest
  }

  async setLatest(reading: TemperatureReading): Promise<void> {
    this.setLatestCalls += 1
    this.latest = reading
  }
}

test("returns latest reading", async () => {
  const cache = new FakeCache({
    id: "current",
    temperature: 24.9,
    date: 1700000000001,
  })

  const useCase = new GetLatestTemperature(
    new FakeRepository({
      id: "current",
      temperature: 25.2,
      date: 1700000000000,
    }),
    cache,
  )

  const latest = await useCase.execute()

  assert.deepEqual(latest, {
    id: "current",
    temperature: 24.9,
    date: 1700000000001,
  })
})

test("falls back to repository and backfills cache", async () => {
  const repository = new FakeRepository({
    id: "current",
    temperature: 25.2,
    date: 1700000000000,
  })

  const cache = new FakeCache(null)

  const useCase = new GetLatestTemperature(repository, cache)

  const latest = await useCase.execute()

  assert.deepEqual(latest, {
    id: "current",
    temperature: 25.2,
    date: 1700000000000,
  })

  assert.equal(repository.getLatestCalls, 1)
  assert.equal(cache.setLatestCalls, 1)
})

test("throws not found when no reading exists", async () => {
  const useCase = new GetLatestTemperature(
    new FakeRepository(null),
    new FakeCache(null),
  )

  await assert.rejects(useCase.execute(), NotFoundError)
})
