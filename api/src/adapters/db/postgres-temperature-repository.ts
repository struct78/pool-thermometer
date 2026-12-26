import { Pool } from "pg"
import type { TemperatureRepository } from "../../application/ports/temperature-repository"
import type {
  TemperatureMeasurement,
  TemperatureReading,
} from "../../domain/temperature-reading"

export class PostgresTemperatureRepository implements TemperatureRepository {
  constructor(private readonly pool: Pool) {}

  async ping(): Promise<void> {
    await this.pool.query("SELECT 1")
  }

  async getLatest(): Promise<TemperatureReading | null> {
    const result = await this.pool.query<TemperatureReading>(
      `SELECT id::text AS id, temperature, date
       FROM temperature_history
       ORDER BY date DESC, id DESC
       LIMIT 1`,
    )

    return result.rows[0] ?? null
  }

  async getSince(since: number): Promise<TemperatureReading[]> {
    const result = await this.pool.query<TemperatureReading>(
      `SELECT id::text AS id, temperature, date
       FROM temperature_history
       WHERE date >= $1
       ORDER BY date ASC, id ASC`,
      [since],
    )

    return result.rows
  }

  async recordMeasurement(measurement: TemperatureMeasurement): Promise<void> {
    await this.pool.query(
      `INSERT INTO temperature_history (temperature, date)
       VALUES ($1, $2)`,
      [measurement.temperature, measurement.date],
    )
  }
}
