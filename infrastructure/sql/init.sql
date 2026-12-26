CREATE TABLE IF NOT EXISTS temperature_history (
  id TEXT PRIMARY KEY,
  temperature DOUBLE PRECISION NOT NULL,
  date BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_temperature_history_date
  ON temperature_history (date DESC);
