export const temperatureBackgroundStyles = {
  unknown: "bg-black",
  cold: "bg-blue",
  okay: "bg-purple",
  warm: "bg-orange",
  perfect: "bg-green",
} as const

export const temperatureEmojis = {
  unknown: "😕",
  cold: "🥶",
  okay: "🤷",
  warm: "👌",
  perfect: "🌴",
} as const

export const getKeyFromTemperature = (temperature?: number) => {
  if (!temperature) {
    return "unknown"
  }

  if (temperature < 20) {
    return "cold"
  }

  if (temperature < 25) {
    return "okay"
  }

  if (temperature < 28) {
    return "warm"
  }

  return "perfect"
}

export type TemperatureFeel = keyof typeof temperatureBackgroundStyles
