import { client as WebSocketClient } from "websocket";

export class RconClient {
  private host: string;
  private port: number;
  private pass: string;
  private requestId: number = 1;

  constructor(host: string, port: number, pass: string) {
    this.host = host;
    this.port = port;
    this.pass = pass;
  }

  async send(command: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // Rust использует WebRcon (WebSocket)
      const url = `ws://${this.host}:${this.port}/${this.pass}`;
      
      console.log(`[RCON] Connecting to ${this.host}:${this.port} via WebRcon...`);
      
      const client = new WebSocketClient();
      const currentRequestId = this.requestId++;
      let isResolved = false;

      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          console.log(`[RCON] Timeout (15s) for host: ${this.host}`);
          reject(new Error("RCON Connection Timeout (15s)"));
        }
      }, 15000);

      client.on("connectFailed", (error) => {
        console.error(`[RCON] Connect Error: ${error.toString()}`);
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          reject(new Error(`RCON Connect Failed: ${error.toString()}`));
        }
      });

      client.on("connect", (connection) => {
        console.log(`[RCON] Connected to ${this.host}. Sending command: ${command}`);

        connection.on("error", (error) => {
          console.error(`[RCON] Connection Error: ${error.toString()}`);
          if (!isResolved) {
            isResolved = true;
            clearTimeout(timeout);
            reject(new Error(`RCON Connection Error: ${error.toString()}`));
          }
        });

        connection.on("close", (code, reason) => {
          if (!isResolved) {
            isResolved = true;
            clearTimeout(timeout);
            console.log(`[RCON] Connection closed: ${code} ${reason}`);
            // Для WebRcon закрытие после отправки - норма
            resolve("Command sent (connection closed)");
          }
        });

        connection.on("message", (message) => {
          if (message.type === 'utf8') {
            try {
              const response = JSON.parse(message.utf8Data);
              if (String(response.Identifier) === String(currentRequestId)) {
                console.log(`[RCON] Response for [${currentRequestId}]:`, response.Message);
                if (!isResolved) {
                  isResolved = true;
                  clearTimeout(timeout);
                  connection.close();
                  resolve(response.Message);
                }
              }
            } catch (e) {
              // Игнорируем не JSON сообщения
            }
          }
        });

        // Отправка команды
        const payload = JSON.stringify({
          Identifier: currentRequestId,
          Message: command,
          Name: "WebRcon"
        });

        connection.sendUTF(payload);
      });

      client.connect(url);
    });
  }
}

export const rcon = new RconClient(
  process.env.RCON_HOST || "212.22.93.27",
  Number(process.env.RCON_PORT) || 28026,
  process.env.RCON_PASS || "jy7626s4"
);
