import type { IncomingMessage } from "http"
import type { Server as HttpServer } from "http"
import { WebSocketServer, WebSocket } from "ws"
import type { TemperatureUpdatePublisher } from "../../application/ports/temperature-update-publisher"
import type { TemperatureReading } from "../../domain/temperature-reading"

export class WebSocketTemperatureGateway implements TemperatureUpdatePublisher {
  private readonly webSocketServer: WebSocketServer

  constructor(private readonly path: string = "/ws") {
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
}
