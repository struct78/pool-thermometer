export type TemperatureReading = {
  id: string;
  temperature: number;
  date: number;
};

export type TemperatureMeasurement = {
  temperature: number;
  date: number;
  historyId: string;
};
