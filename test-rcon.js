import WS from "ws";

const host = "212.22.93.27";
const port = 28026;
const pass = "jy7626s4";
const command = "status";

const url = `ws://${host}:${port}/${pass}`;
console.log(`Connecting to ${url}...`);

const ws = new WS(url);

ws.on("open", () => {
  console.log("Connected!");
  const payload = JSON.stringify({
    Identifier: 1,
    Message: command,
    Name: "WebRcon"
  });
  ws.send(payload);
  console.log("Command sent: " + command);
});

ws.on("message", (data) => {
  console.log("Message received:", data.toString());
  ws.close();
});

ws.on("error", (err) => {
  console.error("Error:", err.message);
});

ws.on("close", (code, reason) => {
  console.log(`Closed: ${code} ${reason}`);
  process.exit();
});

setTimeout(() => {
  console.log("Timeout reached");
  ws.close();
  process.exit();
}, 10000);
