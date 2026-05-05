import { WebSocket } from "ws";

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
      // Rust использует WebRcon поверх WebSockets
      const url = `ws://${this.host}:${this.port}/${this.pass}`;
      
      console.log(`[RCON] Connecting to ${this.host}:${this.port}...`);
      
      let ws: any;
      try {
        // Динамический импорт для предотвращения проблем с бандлингом на Vercel
        const WSModule = require('ws');
        const WSConstructor = WSModule.WebSocket || WSModule;
        ws = new WSConstructor(url);
      } catch (e) {
        // Фолбек на стандартный импорт
        ws = new WebSocket(url);
      }
      
      const currentRequestId = this.requestId++;
      let isResolved = false;
      
      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
            ws.close();
            console.log(`[RCON] Timeout (15s) for host: ${this.host}, command: ${command}`);
            reject(new Error("RCON Connection Timeout (15s)"));
          }
        }
      }, 15000);

      ws.on("open", () => {
        try {
          console.log(`[RCON] Connected to ${this.host}. Sending: ${command}`);
          const payload = JSON.stringify({
            Identifier: currentRequestId,
            Message: command,
            Name: "WebRcon"
          });
          
          // Возвращаем стандартную отправку, но через WebSocket класс
          // Маскирование ОБЯЗАТЕЛЬНО для Rust (ошибка 1002 без него)
          ws.send(payload, (err: any) => {
            if (err) {
              console.error(`[RCON] Send Error: ${err.message}`);
              if (!isResolved) {
                isResolved = true;
                clearTimeout(timeout);
                ws.close();
                reject(err);
              }
            }
          });
        } catch (sendErr: any) {
          console.error(`[RCON] Critical Send Error: ${sendErr.message}`);
          if (!isResolved) {
            isResolved = true;
            clearTimeout(timeout);
            ws.close();
            reject(sendErr);
          }
        }
      });

      ws.on("message", (data: any) => {
        try {
          const dataStr = data.toString();
          console.log(`[RCON] Raw message from ${this.host}: ${dataStr.substring(0, 200)}${dataStr.length > 200 ? '...' : ''}`);
          const response = JSON.parse(dataStr);
          
          // Identifier может быть строкой или числом в зависимости от сервера
          if (String(response.Identifier) === String(currentRequestId)) {
            console.log(`[RCON] Response for [${currentRequestId}]:`, response.Message);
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

      ws.on("error", (err: any) => {
        console.error(`[RCON] WebSocket Error for ${this.host}: ${err.message}`);
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          ws.close();
          reject(new Error(`RCON WebSocket Error: ${err.message}`));
        }
      });

      ws.on("close", (code: number, reason: Buffer) => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          const reasonStr = reason ? reason.toString() : "";
          console.log(`[RCON] Connection closed: ${code} ${reasonStr}`);
          
          // Если соединение закрыто с кодом ошибки (например, 1002), отклоняем промис
          if (code !== 1000 && code !== 1005 && code !== 1006) {
            reject(new Error(`RCON Connection closed with error code ${code}: ${reasonStr}`));
          } else {
            // Если мы отправили команду и соединение закрылось штатно, считаем успешным
            resolve("Connection closed after command sent");
          }
        }
      });
    });
  }
}

export const rcon = new RconClient(
  process.env.RCON_HOST || "212.22.93.27",
  Number(process.env.RCON_PORT) || 28026,
  process.env.RCON_PASS || "jy7626s4"
);
