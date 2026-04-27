import WS from "ws";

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
      // Rust использует WebRCON поверх WebSockets
      const url = `ws://${this.host}:${this.port}/${this.pass}`;
      
      console.log(`Connecting to RCON: ws://${this.host}:${this.port}/****`);
      
      const ws = new WS(url);
      
      const currentRequestId = this.requestId++;
      let isResolved = false;
      
      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          if (ws.readyState !== WS.CLOSED) {
            ws.close();
            console.log(`Rcon timeout for command: ${command}`);
            resolve("Command sent (timeout waiting for response)");
          }
        }
      }, 5000);

      ws.on("open", () => {
        console.log(`RCON Connected. Sending command: ${command}`);
        const payload = JSON.stringify({
          Identifier: currentRequestId,
          Message: command,
          Name: "WebRcon"
        });
        ws.send(payload);
      });

      ws.on("message", (data) => {
        try {
          const dataStr = data.toString();
          const response = JSON.parse(dataStr);
          if (response.Identifier === currentRequestId) {
            console.log(`RCON Response:`, response.Message);
            if (!isResolved) {
              isResolved = true;
              clearTimeout(timeout);
              ws.close();
              resolve(response.Message);
            }
          }
        } catch (e) {
          // Игнорируем сообщения, которые не являются JSON (например, логи сервера)
        }
      });

      ws.on("error", (err) => {
        console.error("RCON Connection Error:", err.message);
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          ws.close();
          reject(new Error(`RCON WebSocket Error: ${err.message}`));
        }
      });

      ws.on("close", () => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          reject(new Error("RCON Connection closed unexpectedly"));
        }
      });
    });
  }
}

export const rcon = new RconClient(
  process.env.RCON_HOST || "212.22.93.90",
  Number(process.env.RCON_PORT) || 28026,
  process.env.RCON_PASS || "8m473"
);
