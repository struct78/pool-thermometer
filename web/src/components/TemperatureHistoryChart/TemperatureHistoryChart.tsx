"use client"

import { format } from "date-fns"
import Link from "next/link"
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
  date: number | string
  temperature: number
}

type TemperatureHistoryChartDataPoint = {
  id: string
  date: number
  temperature: number
  label: string
  hoverLabel: string
}

interface TemperatureHistoryChartProps {
  points: TemperatureHistoryPoint[]
}

const TemperatureHistoryTooltip = ({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: TemperatureHistoryChartDataPoint }>
}) => {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const point = payload[0]?.payload

  if (!point) {
    return null
  }

  return (
    <div className="rounded-lg bg-black/80 px-3 py-2 text-white">
      <div className="text-xxs text-white/80">{point.hoverLabel}</div>
      <div className="text-xs font-semibold">
        {point.temperature.toFixed(1)} °C
      </div>
    </div>
  )
}

export const TemperatureHistoryChart = ({
  points,
}: TemperatureHistoryChartProps) => {
  const toEpochMs = (value: number | string): number | null => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  const data = points
    .map((point) => {
      const epochMs = toEpochMs(point.date)

      if (epochMs === null) {
        return null
      }

      return {
        ...point,
        date: epochMs,
        label: format(new Date(epochMs), "MMM d"),
        hoverLabel: format(new Date(epochMs), "PPP p"),
      }
    })
    .filter(
      (
        point,
      ): point is {
        id: string
        date: number
        temperature: number
        label: string
        hoverLabel: string
      } => point !== null,
    )

  if (data.length === 0) {
    return (
      <div className="rounded-xl p-6 text-white/90">
        No temperature data for the last 30 days yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8 rounded-xl p-4">
      <div className="mb-3 text-center text-sm font-extralight leading-none text-white/90 sm:text-md">
        Last 30 days
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ left: 8, right: 12, top: 8, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.2)"
            />
            <XAxis
              dataKey="label"
              stroke="rgba(255,255,255,0.8)"
              minTickGap={24}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={["dataMin - 1", "dataMax + 1"]}
              stroke="rgba(255,255,255,0.8)"
              tick={{ fontSize: 12 }}
              unit="°C"
            />
            <Tooltip content={<TemperatureHistoryTooltip />} />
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
      <Link className="text-white/90 hover:text-white" href="/">
        Back to live view
      </Link>
    </div>
  )
}
