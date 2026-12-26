import Link from "next/link"
import { TemperatureHistoryChart } from "~/components/TemperatureHistoryChart/TemperatureHistoryChart"
import { apiBaseUrl } from "~/lib/api"
import {
  getKeyFromTemperature,
  temperatureBackgroundStyles,
} from "~/lib/temperature-theme"

type TemperatureHistoryPoint = {
  id: string
  date: number | string
  temperature: number
}

const getTemperatureHistory = async (): Promise<TemperatureHistoryPoint[]> => {
  const res = await fetch(`${apiBaseUrl}/app/history/30d`, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to fetch temperature history")
  }

  return res.json() as Promise<TemperatureHistoryPoint[]>
}

export default async function HistoryPage() {
  const points = await getTemperatureHistory()
  const latest = points.at(-1)
  const feel = getKeyFromTemperature(latest?.temperature)

  return (
    <main
      className={`min-h-screen px-4 py-10 text-white transition-colors duration-500 ${temperatureBackgroundStyles[feel]}`}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-center space-y-6">
        <TemperatureHistoryChart points={points} />
      </div>
    </main>
  )
}
