export interface TemperatureReading {
  id: string;
  temperature: number;
  date: number;
}

export interface TemperatureMeasurement {
  temperature: number;
  date: number;
  historyId: string;
}
