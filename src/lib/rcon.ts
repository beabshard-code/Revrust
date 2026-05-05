import { Rcon } from "rcon-client";

export class RconClient {
  private host: string;
  private port: number;
  private pass: string;

  constructor(host: string, port: number, pass: string) {
    this.host = host;
    this.port = port;
    this.pass = pass;
  }

  async send(command: string): Promise<string> {
    console.log(`[RCON] Connecting to ${this.host}:${this.port}...`);
    
    let rcon: Rcon | null = null;
    try {
      // Используем библиотеку rcon-client, которая работает стабильнее на Vercel
      rcon = await Rcon.connect({
        host: this.host,
        port: this.port,
        password: this.pass,
        timeout: 10000 // 10 секунд таймаут
      });

      console.log(`[RCON] Connected to ${this.host}. Sending: ${command}`);
      const response = await rcon.send(command);
      console.log(`[RCON] Response: ${response.substring(0, 200)}${response.length > 200 ? '...' : ''}`);
      
      return response;
    } catch (err: any) {
      console.error(`[RCON] Error during command execution: ${err.message}`);
      throw err;
    } finally {
      if (rcon) {
        try {
          await rcon.end();
        } catch (e) {
          // Игнорируем ошибки при закрытии
        }
      }
    }
  }
}

export const rcon = new RconClient(
  process.env.RCON_HOST || "212.22.93.27",
  Number(process.env.RCON_PORT) || 28026,
  process.env.RCON_PASS || "jy7626s4"
);
