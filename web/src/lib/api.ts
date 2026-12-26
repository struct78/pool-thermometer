import { env } from "~/env"

interface EndpointResolver {
  getApiBaseUrl(): string
  getApiWebSocketUrl(): string
}

class EnvironmentEndpointResolver implements EndpointResolver {
  getApiBaseUrl(): string {
    return this.removeTrailingSlash(env.NEXT_PUBLIC_API_BASE_URL)
  }

  getApiWebSocketUrl(): string {
    if (env.NEXT_PUBLIC_API_WS_URL) {
      return this.removeTrailingSlash(env.NEXT_PUBLIC_API_WS_URL)
    }

    const baseHttpUrl = this.getApiBaseUrl()
    const wsProtocolUrl = baseHttpUrl.replace(/^http/i, "ws")
    return `${wsProtocolUrl}/ws`
  }

  private removeTrailingSlash(value: string): string {
    return value.replace(/\/$/, "")
  }
}

const endpointResolver = new EnvironmentEndpointResolver()

export const apiBaseUrl = endpointResolver.getApiBaseUrl()
export const apiWebSocketUrl = endpointResolver.getApiWebSocketUrl()
