import type { IncomingMessage } from "http"
import type { Server as HttpServer } from "http"
import { WebSocketServer, WebSocket } from "ws"
import type { TemperatureCache } from "../../application/ports/temperature-cache"
import type { TemperatureUpdatePublisher } from "../../application/ports/temperature-update-publisher"
import type { TemperatureReading } from "../../domain/temperature-reading"

export class WebSocketTemperatureGateway implements TemperatureUpdatePublisher {
  private readonly webSocketServer: WebSocketServer

  constructor(
    private readonly cache: TemperatureCache,
    private readonly path: string = "/ws",
  ) {
    this.webSocketServer = new WebSocketServer({ noServer: true })
  }

  register(httpServer: HttpServer): void {
    httpServer.on("upgrade", (request, socket, head) => {
      if (!this.isPathMatch(request)) {
        socket.destroy()
        return
      }

      this.webSocketServer.handleUpgrade(
        request,
        socket,
        head,
        (client: WebSocket) => {
          void this.sendLatestFromCache(client)
          this.webSocketServer.emit("connection", client, request)
        },
      )
    })
  }

  publishLatest(reading: TemperatureReading): void {
    const payload = JSON.stringify(reading)

    this.webSocketServer.clients.forEach((client: WebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload)
      }
    })
  }

  private isPathMatch(request: IncomingMessage): boolean {
    const host = request.headers.host ?? "localhost"
    const pathname = new URL(request.url ?? "/", `http://${host}`).pathname
    return pathname === this.path
  }

  private async sendLatestFromCache(client: WebSocket): Promise<void> {
    try {
      const latest = await this.cache.getLatest()

      if (!latest || client.readyState !== WebSocket.OPEN) {
        return
      }

      client.send(JSON.stringify(latest))
    } catch (error) {
      console.error(error)
    }
  }
}
