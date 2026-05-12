import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { WebSocketServer } from "ws";
import { config } from "dotenv";

config(); // Load variables from .env

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      // Be sure to pass `true` as the second argument to `url.parse`.
      // This tells it to parse the query portion of the URL.
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error occurred handling", req.url, err);
      res.statusCode = 500;
      res.end("internal server error");
    }
  });

  // Setup WebSocket Server
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", (ws, req) => {
    console.log("🟢 Client connected to WebSocket");

    ws.on("message", (message) => {
      try {
        const parsed = JSON.parse(message.toString());
        // Broadcast the message to all connected clients
        wss.clients.forEach((client) => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify(parsed));
          }
        });
      } catch (err) {
        console.error("Invalid WS message:", message.toString());
      }
    });

    ws.on("close", () => {
      console.log("🔴 Client disconnected from WebSocket");
    });
  });

  server.on("upgrade", (req, socket, head) => {
    const { pathname } = parse(req.url || "/", true);

    if (pathname === "/api/ws") {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    }
    // DO NOT destroy the socket here for other paths!
    // Next.js uses WebSockets for HMR (_next/webpack-hmr).
    // It has its own upgrade listener which will handle the rest.
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> WebSocket Server ready on ws://${hostname}:${port}/api/ws`);
  });
});
