DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'temperature_history'
      AND column_name = 'id'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE temperature_history RENAME TO temperature_history_legacy;

    CREATE TABLE temperature_history (
      id BIGSERIAL PRIMARY KEY,
      temperature DOUBLE PRECISION NOT NULL,
      date BIGINT NOT NULL
    );

    INSERT INTO temperature_history (temperature, date)
    SELECT temperature, date
    FROM temperature_history_legacy
    WHERE id <> 'current'
    ORDER BY date, id;

    DROP TABLE temperature_history_legacy;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS temperature_history (
  id BIGSERIAL PRIMARY KEY,
  temperature DOUBLE PRECISION NOT NULL,
  date BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_temperature_history_date
  ON temperature_history (date DESC);
