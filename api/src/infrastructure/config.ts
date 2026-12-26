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
      port: Number(this.getOptional("PORT", "3001")),
      databaseUrl: this.getRequired("DATABASE_URL"),
      writeApiKey: this.getRequired("WRITE_API_KEY"),
      corsOrigin: this.getOptional("CORS_ORIGIN", "*"),
      isProduction: process.env.NODE_ENV === "production",
      alexaSkillId: this.getOptional("ALEXA_SKILL_ID", null),
      alexaEndpointPath: this.getOptional("ALEXA_ENDPOINT_PATH", "/alexa"),
      alexaVerifySignature:
        this.getOptional("ALEXA_VERIFY_SIGNATURE", "true").toLowerCase() !==
        "false",
      redisUrl: this.getOptional("REDIS_URL", null),
    }
  }

  private getOptional<T extends string | null>(
    key: string,
    defaultValue: T,
  ): string | T {
    const value = process.env[key]

    if (value === undefined) {
      return defaultValue
    }

    return value
  }

  private getRequired(key: string): string {
    const value = process.env[key]

    if (!value) {
      throw new Error(`${key} is required`)
    }

    return value
  }
}
