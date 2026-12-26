import assert from "node:assert/strict"
import test from "node:test"
import { ValidationError } from "../../src/application/errors/application-errors"
import type { TemperatureRepository } from "../../src/application/ports/temperature-repository"
import { GetTemperatureHistory } from "../../src/application/use-cases/get-temperature-history"
import type {
  TemperatureMeasurement,
  TemperatureReading,
} from "../../src/domain/temperature-reading"

class FakeRepository implements TemperatureRepository {
  public sinceCalledWith: number | null = null

  constructor(private readonly rows: TemperatureReading[]) {}

  async ping(): Promise<void> {}

  async getLatest(): Promise<TemperatureReading | null> {
    return this.rows.at(-1) ?? null
  }

  async getSince(since: number): Promise<TemperatureReading[]> {
    this.sinceCalledWith = since
    return this.rows
  }

  async recordMeasurement(
    _measurement: TemperatureMeasurement,
  ): Promise<void> {}
}

test("loads history for provided day window", async () => {
  const rows: TemperatureReading[] = [
    { id: "1", temperature: 24.2, date: 1700000000000 },
    { id: "2", temperature: 25.1, date: 1700003600000 },
  ]

  const repository = new FakeRepository(rows)
  const useCase = new GetTemperatureHistory(repository, {
    now: () => 1700100000000,
  })

  const result = await useCase.execute(30)

  assert.deepEqual(result, rows)
  assert.equal(repository.sinceCalledWith, 1697508000000)
})

test("rejects invalid day count", async () => {
  const repository = new FakeRepository([])
  const useCase = new GetTemperatureHistory(repository, {
    now: () => 1700100000000,
  })

  await assert.rejects(useCase.execute(0), ValidationError)
  await assert.rejects(useCase.execute(-1), ValidationError)
  await assert.rejects(useCase.execute(2.5), ValidationError)
})
