const express = require("express");
const cors = require("cors");
const http = require("http");
const WebSocket = require("ws");

const PORT = Number(process.env.AUTOMATION_PORT || 3842);
const API_KEY = String(process.env.AUTOMATION_API_KEY || "").trim();

if (!API_KEY) {
  console.warn("[automation-bridge] WARNING: AUTOMATION_API_KEY is not set.");
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const state = {
  protocol: "automation.v1",
  status: "idle",
  approval: "ask",
  scope: ["Chrome", "Notepad"],
  queue: [],
  currentAction: null,
  lastError: null,
  updatedAt: Date.now(),
};

function requireKey(req, res, next) {
  if (!API_KEY) return next();
  const key = String(req.headers["x-api-key"] || "");
  if (key !== API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

const server = http.createServer(app);
const wss = new WebSocket.Server({ noServer: true });

function broadcast(payload) {
  const data = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

function publishState() {
  state.updatedAt = Date.now();
  broadcast({ type: "state", state });
}

server.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname !== "/automation/live") {
    socket.destroy();
    return;
  }
  if (API_KEY) {
    const key = url.searchParams.get("key") || "";
    if (key !== API_KEY) {
      socket.destroy();
      return;
    }
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit("connection", ws, req);
  });
});

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ type: "state", state }));
});

app.get("/automation/state", requireKey, (req, res) => {
  res.json(state);
});

app.post("/automation/approve", requireKey, (req, res) => {
  state.status = "running";
  state.lastError = null;
  publishState();
  res.json({ ok: true, state });
});

app.post("/automation/skip", requireKey, (req, res) => {
  state.queue.shift();
  publishState();
  res.json({ ok: true, state });
});

app.post("/automation/stop", requireKey, (req, res) => {
  state.status = "stopped";
  publishState();
  res.json({ ok: true, state });
});

app.post("/automation/queue", requireKey, (req, res) => {
  const actions = Array.isArray(req.body?.actions) ? req.body.actions : [];
  state.queue = state.queue.concat(actions);
  publishState();
  res.json({ ok: true, state });
});

app.post("/automation/scope", requireKey, (req, res) => {
  const scope = Array.isArray(req.body?.scope) ? req.body.scope : [];
  state.scope = scope;
  publishState();
  res.json({ ok: true, state });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[automation-bridge] listening on http://127.0.0.1:${PORT}`);
});
