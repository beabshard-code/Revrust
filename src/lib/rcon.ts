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
      
      // Используем нативный глобальный WebSocket (без библиотеки 'ws'), 
      // чтобы избежать ошибки bufferUtil.mask в Next.js
      const ws = new WebSocket(url);
      
      const currentRequestId = this.requestId++;
      
      ws.onopen = () => {
        console.log(`Connected to WebRCON. Sending command: ${command}`);
        const payload = JSON.stringify({
          Identifier: currentRequestId,
          Message: command,
          Name: "WebRcon"
        });
        ws.send(payload);
      };

      ws.onmessage = (event) => {
        try {
          const data = event.data;
          const dataStr = typeof data === "string" ? data : data.toString();
          const response = JSON.parse(dataStr);
          if (response.Identifier === currentRequestId) {
            console.log(`RCON Response for [${command}]:`, response.Message);
            ws.close();
            resolve(response.Message);
          }
        } catch (e) {
          // Игнорируем сообщения, которые не являются JSON
        }
      };

      ws.onerror = (event) => {
        console.error("RCON Connection Error");
        ws.close();
        reject(new Error("WebSocket Error"));
      };

      // Закрываем соединение по таймауту
      const timeout = setTimeout(() => {
        if (ws.readyState !== WebSocket.CLOSED) {
          ws.close();
          resolve("Command sent (timeout waiting for response)");
        }
      }, 5000);

      ws.onclose = () => {
        clearTimeout(timeout);
      };
    });
  }
}

export const rcon = new RconClient(
  process.env.RCON_HOST || "212.22.93.90",
  Number(process.env.RCON_PORT) || 28026,
  process.env.RCON_PASS || "8m473"
);
