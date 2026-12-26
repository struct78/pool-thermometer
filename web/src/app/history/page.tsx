import Link from "next/link"
import { TemperatureHistoryChart } from "~/components/TemperatureHistoryChart/TemperatureHistoryChart"
import { apiBaseUrl } from "~/lib/api"

type TemperatureHistoryPoint = {
  id: string
  date: number
  temperature: number
}

const getTemperatureHistory = async (): Promise<TemperatureHistoryPoint[]> => {
  const res = await fetch(`${apiBaseUrl}/app/history/30d`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error("Failed to fetch temperature history")
  }

  return res.json() as Promise<TemperatureHistoryPoint[]>
}

export default async function HistoryPage() {
  const points = await getTemperatureHistory()

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Pool Temperature History</h1>
          <Link className="text-cyan-300 hover:text-cyan-200" href="/">
            Back to live view
          </Link>
        </div>

        <TemperatureHistoryChart points={points} />
      </div>
    </main>
  )
}