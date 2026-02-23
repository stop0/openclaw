# OpenClaw Automation Bridge

Local WebSocket + REST bridge for the OpenClaw Automation panel.

## Setup

```bash
cd tools/automation-bridge
npm install
```

## Run

```bash
# Windows PowerShell
$env:AUTOMATION_API_KEY = "your-key"
$env:AUTOMATION_PORT = "3842"   # optional
npm start
```

## Endpoints

- `GET /automation/state`
- `POST /automation/approve`
- `POST /automation/skip`
- `POST /automation/stop`
- `POST /automation/queue`  (body: `{ actions: [...] }`)
- `POST /automation/scope`  (body: `{ scope: ["Chrome", "Notepad"] }`)

**Auth:** `X-API-Key: <key>` header required.

## WebSocket

- `ws://127.0.0.1:3842/automation/live?key=<API_KEY>`

Server emits:
```json
{ "type": "state", "state": { ... } }
```
