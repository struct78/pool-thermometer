import { Pool } from "pg";
import type { TemperatureRepository } from "../../application/ports/temperature-repository";
import type { TemperatureMeasurement, TemperatureReading } from "../../domain/temperature-reading";

export class PostgresTemperatureRepository implements TemperatureRepository {
  constructor(private readonly pool: Pool) {}

  async ping(): Promise<void> {
    await this.pool.query("SELECT 1");
  }

  async getLatest(): Promise<TemperatureReading | null> {
    const result = await this.pool.query<TemperatureReading>(
      `SELECT id, temperature, date
       FROM temperature_history
       WHERE id = 'current'
       LIMIT 1`,
    );

    return result.rows[0] ?? null;
  }

  async recordMeasurement(measurement: TemperatureMeasurement): Promise<void> {
    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");

      await client.query(
        `INSERT INTO temperature_history (id, temperature, date)
         VALUES ($1, $2, $3)
         ON CONFLICT (id)
         DO UPDATE SET
           temperature = EXCLUDED.temperature,
           date = EXCLUDED.date`,
        ["current", measurement.temperature, measurement.date],
      );

      await client.query(
        `INSERT INTO temperature_history (id, temperature, date)
         VALUES ($1, $2, $3)`,
        [measurement.historyId, measurement.temperature, measurement.date],
      );

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
