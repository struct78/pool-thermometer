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
  temperature: number | null
  solidTemperature: number | null
  gapTemperature: number | null
  label: string
  hoverLabel: string
  gapLabel?: string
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

  if (point.temperature === null) {
    return (
      <div className="rounded-lg bg-black/80 px-3 py-2 text-white">
        <div className="text-xxs text-white/80">
          {point.gapLabel ?? point.hoverLabel}
        </div>
        <div className="text-xs font-semibold">Data gap (&gt; 5 minutes)</div>
      </div>
    )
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
  const GAP_THRESHOLD_MS = 5 * 60 * 1000

  const toEpochMs = (value: number | string): number | null => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  const normalizedPoints = points
    .map((point) => {
      const epochMs = toEpochMs(point.date)

      if (epochMs === null) {
        return null
      }

      return {
        ...point,
        date: epochMs,
        temperature: point.temperature,
      }
    })
    .filter(
      (
        point,
      ): point is {
        id: string
        date: number
        temperature: number
      } => point !== null,
    )

  const data: TemperatureHistoryChartDataPoint[] = []

  normalizedPoints.forEach((point, index) => {
    const previous = normalizedPoints[index - 1]

    if (previous && point.date - previous.date > GAP_THRESHOLD_MS) {
      data.push({
        id: `gap-break-${previous.id}-${point.id}`,
        date: previous.date + 1,
        temperature: null,
        solidTemperature: null,
        gapTemperature: null,
        label: format(new Date(previous.date), "MMM d"),
        hoverLabel: format(new Date(previous.date), "PPP p"),
        gapLabel: `${format(new Date(previous.date), "PPP p")} to ${format(new Date(point.date), "PPP p")}`,
      })

      data.push({
        id: `gap-start-${previous.id}-${point.id}`,
        date: previous.date + 2,
        temperature: null,
        solidTemperature: null,
        gapTemperature: previous.temperature,
        label: format(new Date(previous.date), "MMM d"),
        hoverLabel: format(new Date(previous.date), "PPP p"),
        gapLabel: `${format(new Date(previous.date), "PPP p")} to ${format(new Date(point.date), "PPP p")}`,
      })

      data.push({
        id: `gap-end-${previous.id}-${point.id}`,
        date: point.date - 1,
        temperature: null,
        solidTemperature: null,
        gapTemperature: point.temperature,
        label: format(new Date(point.date), "MMM d"),
        hoverLabel: format(new Date(point.date), "PPP p"),
        gapLabel: `${format(new Date(previous.date), "PPP p")} to ${format(new Date(point.date), "PPP p")}`,
      })
    }

    data.push({
      id: point.id,
      date: point.date,
      temperature: point.temperature,
      solidTemperature: point.temperature,
      gapTemperature: null,
      label: format(new Date(point.date), "MMM d"),
      hoverLabel: format(new Date(point.date), "PPP p"),
    })
  })

  if (data.length === 0) {
    return (
      <div className="rounded-xl p-6 text-white/90">
        No temperature data for the last 30 days yet.
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col items-center justify-center gap-8 rounded-xl p-4">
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
              dataKey="solidTemperature"
              stroke="#22d3ee"
              strokeWidth={1}
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              type="linear"
              dataKey="gapTemperature"
              stroke="#22d3ee"
              strokeWidth={2}
              strokeDasharray="2 2"
              dot={false}
              activeDot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Link className="text-white/90 underline hover:text-white" href="/">
        Back to live view
      </Link>
    </div>
  )
}
