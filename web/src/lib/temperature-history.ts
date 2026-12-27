import { format, startOfDay } from "date-fns"

export type TemperatureHistoryPoint = {
  id: string
  date: number | string
  temperature: number
}

export type NormalizedHistoryPoint = {
  id: string
  date: number
  temperature: number
}

export type TemperatureHistoryChartDataPoint = {
  id: string
  date: number
  temperature: number | null
  solidTemperature: number | null
  gapTemperature: number | null
  label: string
  hoverLabel: string
  gapLabel?: string
  minTemperature?: number
  maxTemperature?: number
  sampleCount?: number
}

export type HistoryViewKey = "today" | "7d" | "30d"

export interface HistoryViewConfig {
  key: HistoryViewKey
  title: string
  emptyMessage: string
  bucketSizeMs: number
  gapThresholdMs: number
  gapThresholdLabel: string
  axisDateFormat: string
  hoverDateFormat: string
  getWindowStartMs: (nowMs: number) => number
}

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

export const HISTORY_VIEWS: HistoryViewConfig[] = [
  {
    key: "today",
    title: "Today",
    emptyMessage: "No temperature data for today yet.",
    bucketSizeMs: 15 * MINUTE_MS,
    gapThresholdMs: 30 * MINUTE_MS,
    gapThresholdLabel: "> 30 minutes",
    axisDateFormat: "h:mm a",
    hoverDateFormat: "PPP p",
    getWindowStartMs: (nowMs) => startOfDay(new Date(nowMs)).getTime(),
  },
  {
    key: "7d",
    title: "Past 7 days",
    emptyMessage: "No temperature data for the past 7 days yet.",
    bucketSizeMs: 2 * HOUR_MS,
    gapThresholdMs: 4 * HOUR_MS,
    gapThresholdLabel: "> 4 hours",
    axisDateFormat: "EEE d",
    hoverDateFormat: "EEE, MMM d, p",
    getWindowStartMs: (nowMs) => nowMs - 7 * DAY_MS,
  },
  {
    key: "30d",
    title: "Past 30 days",
    emptyMessage: "No temperature data for the past 30 days yet.",
    bucketSizeMs: 6 * HOUR_MS,
    gapThresholdMs: 12 * HOUR_MS,
    gapThresholdLabel: "> 12 hours",
    axisDateFormat: "MMM d",
    hoverDateFormat: "PPP p",
    getWindowStartMs: (nowMs) => nowMs - 30 * DAY_MS,
  },
]

export function normalizeHistoryPoints(
  points: TemperatureHistoryPoint[],
): NormalizedHistoryPoint[] {
  return points
    .map((point) => {
      const epochMs = Number(point.date)

      if (!Number.isFinite(epochMs)) {
        return null
      }

      return {
        id: point.id,
        date: epochMs,
        temperature: point.temperature,
      }
    })
    .filter((point): point is NormalizedHistoryPoint => point !== null)
    .sort((a, b) => a.date - b.date)
}

interface AggregatedBucket {
  date: number
  sum: number
  min: number
  max: number
  count: number
}

export function buildAggregatedChartData(
  normalizedPoints: NormalizedHistoryPoint[],
  view: HistoryViewConfig,
  nowMs: number,
): TemperatureHistoryChartDataPoint[] {
  const windowStartMs = view.getWindowStartMs(nowMs)
  const buckets = new Map<number, AggregatedBucket>()

  for (const point of normalizedPoints) {
    if (point.date < windowStartMs || point.date > nowMs) {
      continue
    }

    const dayStartMs = startOfDay(new Date(point.date)).getTime()
    const bucketIndex = Math.floor(
      (point.date - dayStartMs) / view.bucketSizeMs,
    )
    const bucketStartMs = dayStartMs + bucketIndex * view.bucketSizeMs

    const existing = buckets.get(bucketStartMs)
    if (existing) {
      existing.sum += point.temperature
      existing.min = Math.min(existing.min, point.temperature)
      existing.max = Math.max(existing.max, point.temperature)
      existing.count += 1
    } else {
      buckets.set(bucketStartMs, {
        date: bucketStartMs,
        sum: point.temperature,
        min: point.temperature,
        max: point.temperature,
        count: 1,
      })
    }
  }

  const aggregated = Array.from(buckets.values()).sort(
    (a, b) => a.date - b.date,
  )

  const data: TemperatureHistoryChartDataPoint[] = []

  const roundToOneDecimal = (value: number) => Math.round(value * 10) / 10

  aggregated.forEach((bucket, index) => {
    const avgTemperature = roundToOneDecimal(bucket.sum / bucket.count)
    const previous = aggregated[index - 1]

    if (previous && bucket.date - previous.date > view.gapThresholdMs) {
      const previousAvg = roundToOneDecimal(previous.sum / previous.count)
      const gapLabel = `${format(new Date(previous.date), view.hoverDateFormat)} to ${format(new Date(bucket.date), view.hoverDateFormat)}`

      data.push({
        id: `${view.key}-gap-break-${previous.date}-${bucket.date}`,
        date: previous.date + 1,
        temperature: null,
        solidTemperature: null,
        gapTemperature: null,
        label: format(new Date(previous.date), view.axisDateFormat),
        hoverLabel: format(new Date(previous.date), view.hoverDateFormat),
        gapLabel,
      })

      data.push({
        id: `${view.key}-gap-start-${previous.date}-${bucket.date}`,
        date: previous.date + 2,
        temperature: null,
        solidTemperature: null,
        gapTemperature: previousAvg,
        label: format(new Date(previous.date), view.axisDateFormat),
        hoverLabel: format(new Date(previous.date), view.hoverDateFormat),
        gapLabel,
      })

      data.push({
        id: `${view.key}-gap-end-${previous.date}-${bucket.date}`,
        date: bucket.date - 1,
        temperature: null,
        solidTemperature: null,
        gapTemperature: avgTemperature,
        label: format(new Date(bucket.date), view.axisDateFormat),
        hoverLabel: format(new Date(bucket.date), view.hoverDateFormat),
        gapLabel,
      })
    }

    data.push({
      id: `${view.key}-${bucket.date}`,
      date: bucket.date,
      temperature: avgTemperature,
      solidTemperature: avgTemperature,
      gapTemperature: null,
      label: format(new Date(bucket.date), view.axisDateFormat),
      hoverLabel: format(new Date(bucket.date), view.hoverDateFormat),
      minTemperature: bucket.min,
      maxTemperature: bucket.max,
      sampleCount: bucket.count,
    })
  })

  return data
}
