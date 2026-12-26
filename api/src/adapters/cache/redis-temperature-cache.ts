import { createClient, type RedisClientType } from "redis"
import type { TemperatureCache } from "../../application/ports/temperature-cache"
import type { TemperatureReading } from "../../domain/temperature-reading"

export class RedisTemperatureCache implements TemperatureCache {
  private readonly cacheKey = "pool:temperature:latest"
  private isConnected = false

  constructor(private readonly client: ReturnType<typeof createClient>) {}

  static create(redisUrl: string): RedisTemperatureCache {
    const client = createClient({ url: redisUrl })

    client.on("error", (error) => {
      console.error(error)
    })

    return new RedisTemperatureCache(client)
  }

  async getLatest(): Promise<TemperatureReading | null> {
    await this.connectIfNeeded()
    const serialized = await this.client.get(this.cacheKey)

    if (!serialized) {
      return null
    }

    const parsed = JSON.parse(serialized) as TemperatureReading

    if (
      !parsed ||
      typeof parsed.id !== "string" ||
      typeof parsed.temperature !== "number" ||
      typeof parsed.date !== "number"
    ) {
      return null
    }

    return parsed
  }

  async setLatest(reading: TemperatureReading): Promise<void> {
    await this.connectIfNeeded()
    await this.client.set(this.cacheKey, JSON.stringify(reading))
  }

  private async connectIfNeeded(): Promise<void> {
    if (this.isConnected) {
      return
    }

    await this.client.connect()
    this.isConnected = true
  }
}
