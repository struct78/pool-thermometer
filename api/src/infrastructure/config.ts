export interface AppConfig {
  port: number
  databaseUrl: string
  writeApiKey: string
  corsOrigin: string
  isProduction: boolean
  alexaSkillId: string | null
  alexaEndpointPath: string
  alexaVerifySignature: boolean
  redisUrl: string | null
}

export interface ConfigProvider {
  load(): AppConfig
}

export class EnvironmentConfigProvider implements ConfigProvider {
  load(): AppConfig {
    return {
      port: Number(process.env.PORT ?? 3001),
      databaseUrl: this.getRequired("DATABASE_URL"),
      writeApiKey: this.getRequired("WRITE_API_KEY"),
      corsOrigin: process.env.CORS_ORIGIN ?? "*",
      isProduction: process.env.NODE_ENV === "production",
      alexaSkillId: process.env.ALEXA_SKILL_ID ?? null,
      alexaEndpointPath: process.env.ALEXA_ENDPOINT_PATH ?? "/alexa",
      alexaVerifySignature:
        (process.env.ALEXA_VERIFY_SIGNATURE ?? "true").toLowerCase() !==
        "false",
      redisUrl: process.env.REDIS_URL ?? null,
    }
  }

  private getRequired(key: string): string {
    const value = process.env[key]

    if (!value) {
      throw new Error(`${key} is required`)
    }

    return value
  }
}
