import { Query } from "~/components/Query/Query";
import { apiBaseUrl } from "~/lib/api";

type TemperatureHistory = {
  date: number;
  id: string;
  temperature: number;
};

const getTemperature = async () => {
  const res = await fetch(`${apiBaseUrl}/app/read`, { cache: "no-store" });

  if (!res.ok) {
    throw new Error("Failed to fetch latest temperature");
  }

  return res.json() as unknown as TemperatureHistory;
};

export default async function Page() {
  const { date, temperature } = await getTemperature();
  return (
    <>
      <Query temperature={temperature} date={date} />
    </>
  );
}
