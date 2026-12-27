"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  buildAggregatedChartData,
  HISTORY_VIEWS,
  normalizeHistoryPoints,
  type HistoryViewConfig,
  type TemperatureHistoryChartDataPoint,
  type TemperatureHistoryPoint,
} from "~/lib/temperature-history"

interface TemperatureHistoryChartProps {
  points: TemperatureHistoryPoint[]
}

const TemperatureHistoryTooltip = ({
  active,
  payload,
  gapThresholdLabel,
}: {
  active?: boolean
  payload?: Array<{ payload: TemperatureHistoryChartDataPoint }>
  gapThresholdLabel: string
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
        <div className="text-xs font-semibold">
          Data gap ({gapThresholdLabel})
        </div>
      </div>
    )
  }

  const showRange =
    point.sampleCount &&
    point.sampleCount > 1 &&
    point.minTemperature !== undefined &&
    point.maxTemperature !== undefined

  return (
    <div className="rounded-lg bg-black/80 px-3 py-2 text-white">
      <div className="text-xxs text-white/80">{point.hoverLabel}</div>
      <div className="text-xs font-semibold">
        {point.temperature.toFixed(1)} °C
      </div>
      {showRange && (
        <div className="text-xxs text-white/70">
          Avg of {point.sampleCount} readings (
          {point.minTemperature!.toFixed(1)}–{point.maxTemperature!.toFixed(1)}{" "}
          °C)
        </div>
      )}
    </div>
  )
}

const HistoryChartSection = ({
  view,
  data,
}: {
  view: HistoryViewConfig
  data: TemperatureHistoryChartDataPoint[]
}) => {
  return (
    <section className="flex w-full flex-col gap-3">
      <h2 className="text-center text-[1.5rem] font-extralight text-white/90 sm:text-[2rem]">
        {view.title}
      </h2>
      {data.length === 0 ? (
        <div className="rounded-xl p-6 text-center text-xs text-white/80">
          {view.emptyMessage}
        </div>
      ) : (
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
                domain={[
                  (dataMin: number) => Math.floor(dataMin - 1),
                  (dataMax: number) => Math.ceil(dataMax + 1),
                ]}
                stroke="rgba(255,255,255,0.8)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value: number) => `${Number(value).toFixed(1)}°C`}
              />
              <Tooltip
                content={
                  <TemperatureHistoryTooltip
                    gapThresholdLabel={view.gapThresholdLabel}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="solidTemperature"
                stroke="#22d3ee"
                strokeWidth={2}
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
      )}
    </section>
  )
}

export const TemperatureHistoryChart = ({
  points,
}: TemperatureHistoryChartProps) => {
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    setNowMs(Date.now())
  }, [])

  const normalizedPoints = useMemo(
    () => normalizeHistoryPoints(points),
    [points],
  )

  const charts = useMemo(() => {
    if (nowMs === null) {
      return []
    }

    return HISTORY_VIEWS.map((view) => ({
      view,
      data: buildAggregatedChartData(normalizedPoints, view, nowMs),
    }))
  }, [normalizedPoints, nowMs])

  return (
    <div className="flex w-full flex-col items-center justify-center gap-10 rounded-xl p-4">
      <h1 className="text-center text-sm font-extralight leading-none text-white/90">
        History
      </h1>
      {charts.map(({ view, data }) => (
        <HistoryChartSection key={view.key} view={view} data={data} />
      ))}
      <Link className="text-white/90 underline hover:text-white" href="/">
        Back to live view
      </Link>
    </div>
  )
}
