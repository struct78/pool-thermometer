"use client"
import { formatDistance } from "date-fns"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { BiLogoGithub as GithubLogo } from "react-icons/bi"
import { AnimatedNumber } from "../AnimatedNumber/AnimatedNumber"
import { apiWebSocketUrl } from "~/lib/api"

type QueryProps = {
  date: number
  temperature: number
}

type TemperatureStreamPayload = {
  id: string
  date: number
  temperature: number
}

const styles = {
  unknown: "bg-black",
  cold: "bg-blue",
  okay: "bg-purple",
  warm: "bg-orange",
  perfect: "bg-green",
}

const emojis = {
  unknown: "😕",
  cold: "🥶",
  okay: "🤷",
  warm: "👌",
  perfect: "🌴",
}

const getKeyFromTemperature = (temperature?: number) => {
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

export const Query = ({
  date: serverDate,
  temperature: serverTemperature,
}: QueryProps) => {
  const [hasHydrated, setHasHydrated] = useState(false)
  const [now, setNow] = useState(0)
  const [date, setDate] = useState<number>(serverDate)
  const [lastEventTime, setLastEventTime] = useState<number>(serverDate)
  const [temperature, setTemperature] = useState<number>(serverTemperature)
  const [feel, setFeel] = useState<keyof typeof styles>(
    getKeyFromTemperature(temperature),
  )

  const socketRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const lastUpdatedDate =
    hasHydrated && date
      ? `${formatDistance(new Date(date), new Date(now), { includeSeconds: true })} ago`
      : "-"
  const lastEventUpdated =
    hasHydrated && lastEventTime
      ? `${formatDistance(new Date(lastEventTime), new Date(now), { includeSeconds: true })} ago`
      : "-"

  const handleChange = (value: number) => {
    setFeel(getKeyFromTemperature(value))
  }

  useEffect(() => {
    setHasHydrated(true)
    setNow(Date.now())

    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => {
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    let active = true

    const disconnectSocket = () => {
      const currentSocket = socketRef.current

      if (currentSocket) {
        currentSocket.onclose = null
        currentSocket.onerror = null
        currentSocket.onmessage = null
        currentSocket.close()
        socketRef.current = null
      }
    }

    const connect = () => {
      if (!active) {
        return
      }

      const socket = new WebSocket(apiWebSocketUrl)
      socketRef.current = socket

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(
            event.data as string,
          ) as TemperatureStreamPayload

          if (
            typeof payload.date === "number" &&
            typeof payload.temperature === "number"
          ) {
            setDate(payload.date)
            setTemperature(payload.temperature)
            setLastEventTime(new Date().getTime())
          }
        } catch (error) {
          console.error(error)
        }
      }

      socket.onerror = (error) => {
        console.error(error)
      }

      socket.onclose = () => {
        if (!active) {
          return
        }

        reconnectTimeoutRef.current = setTimeout(() => {
          connect()
        }, 2000)
      }
    }

    connect()

    return () => {
      active = false

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }

      disconnectSocket()
    }
  }, [])

  return (
    <main
      className={`flex h-screen w-screen flex-col items-center justify-center text-white transition-colors duration-500 ${styles[feel]}`}
    >
      <h1 className="text-md font-extralight leading-none sm:text-lg lg:text-xl">
        <AnimatedNumber
          duration={4000}
          onChange={handleChange}
          value={temperature}
        />
        &deg;
      </h1>
      <h5 className="text-sm sm:text-md">{emojis[feel]}</h5>
      <h6 className="text-xxs sm:text-xs">
        Pool temperature was measured {lastUpdatedDate}
      </h6>
      <h6 className="text-xxs sm:text-xs">
        Stream last update {lastEventUpdated}
      </h6>
      <Link
        className="mt-4 text-xxs text-white/90 underline sm:text-xs"
        href="/history"
      >
        View 30-day history
      </Link>
      <Link href="https://github.com/struct78/pool-thermometer">
        <GithubLogo className="mt-8 h-4 w-4 md:h-8 md:w-8" />
      </Link>
    </main>
  )
}
