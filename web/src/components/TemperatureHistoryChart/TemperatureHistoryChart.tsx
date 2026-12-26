"use client"

import { format } from "date-fns"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

type TemperatureHistoryPoint = {
  id: string
  date: number
  temperature: number
}

interface TemperatureHistoryChartProps {
  points: TemperatureHistoryPoint[]
}

export const TemperatureHistoryChart = ({
  points,
}: TemperatureHistoryChartProps) => {
  const data = points.map((point) => ({
    ...point,
    label: format(new Date(point.date), "MMM d"),
  }))

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-200">
        No temperature data for the last 30 days yet.
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl">
      <div className="mb-3 text-sm text-slate-300">Last 30 days</div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 8, right: 12, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="label"
              stroke="#cbd5e1"
              minTickGap={24}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={["dataMin - 1", "dataMax + 1"]}
              stroke="#cbd5e1"
              tick={{ fontSize: 12 }}
              unit="°C"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "0.5rem",
              }}
              labelStyle={{ color: "#e2e8f0" }}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#22d3ee"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}