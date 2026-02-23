import type { OpenClawApp } from "../app.ts";

export type AutomationAction = {
  id?: string;
  label: string;
  type?: string;
  payload?: Record<string, unknown>;
};

export type AutomationState = {
  protocol: string;
  status: string;
  approval: string;
  scope: string[];
  queue: AutomationAction[];
  currentAction: AutomationAction | null;
  lastError: string | null;
  updatedAt: number;
};

const DEFAULT_STATE: AutomationState = {
  protocol: "automation.v1",
  status: "disconnected",
  approval: "ask",
  scope: [],
  queue: [],
  currentAction: null,
  lastError: null,
  updatedAt: Date.now(),
};

function buildBaseUrl(host: OpenClawApp): string {
  const raw = host.settings.automationBaseUrl || "http://127.0.0.1:3842";
  return raw.replace(/\/$/, "");
}

function buildWsUrl(baseUrl: string, apiKey: string): string {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/automation/live";
  if (apiKey) {
    url.searchParams.set("key", apiKey);
  }
  return url.toString();
}

function authHeaders(host: OpenClawApp) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const key = host.settings.automationApiKey?.trim();
  if (key) {
    headers["X-API-Key"] = key;
  }
  return headers;
}

export async function loadAutomationState(host: OpenClawApp) {
  const baseUrl = buildBaseUrl(host);
  try {
    const res = await fetch(`${baseUrl}/automation/state`, {
      headers: authHeaders(host),
    });
    if (!res.ok) {
      throw new Error(`State fetch failed (${res.status})`);
    }
    const data = (await res.json()) as AutomationState;
    host.automationState = data;
    host.automationError = null;
  } catch (err) {
    host.automationError = String(err);
    host.automationState = { ...DEFAULT_STATE, status: "error" };
  }
}

export function connectAutomation(host: OpenClawApp) {
  if (host.automationSocket && host.automationSocket.readyState === WebSocket.OPEN) {
    return;
  }
  const baseUrl = buildBaseUrl(host);
  const apiKey = host.settings.automationApiKey?.trim() || "";
  const wsUrl = buildWsUrl(baseUrl, apiKey);
  try {
    host.automationConnecting = true;
    const ws = new WebSocket(wsUrl);
    host.automationSocket = ws;
    ws.onopen = () => {
      host.automationConnected = true;
      host.automationConnecting = false;
      host.automationError = null;
    };
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.type === "state") {
          host.automationState = payload.state as AutomationState;
        } else if (payload?.type === "error") {
          host.automationError = payload.error || "Automation error";
        }
      } catch {
        // ignore parse errors
      }
    };
    ws.onclose = () => {
      host.automationConnected = false;
      host.automationConnecting = false;
    };
    ws.onerror = () => {
      host.automationConnected = false;
      host.automationConnecting = false;
      host.automationError = "Automation WebSocket error";
    };
  } catch (err) {
    host.automationError = String(err);
    host.automationConnecting = false;
  }
}

export function disconnectAutomation(host: OpenClawApp) {
  if (host.automationSocket) {
    host.automationSocket.close();
  }
  host.automationSocket = null;
  host.automationConnected = false;
  host.automationConnecting = false;
}

async function postCommand(host: OpenClawApp, path: string, body?: Record<string, unknown>) {
  const baseUrl = buildBaseUrl(host);
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: authHeaders(host),
    body: body ? JSON.stringify(body) : "{}",
  });
  if (!res.ok) {
    throw new Error(`Command failed (${res.status})`);
  }
  const data = (await res.json()) as { state?: AutomationState };
  if (data.state) {
    host.automationState = data.state;
  }
}

export async function approveAutomation(host: OpenClawApp) {
  await postCommand(host, "/automation/approve");
}

export async function skipAutomation(host: OpenClawApp) {
  await postCommand(host, "/automation/skip");
}

export async function stopAutomation(host: OpenClawApp) {
  await postCommand(host, "/automation/stop");
}

export async function queueDemoActions(host: OpenClawApp) {
  const actions: AutomationAction[] = [
    { label: "Open Chrome", type: "app.open", payload: { app: "chrome" } },
    { label: "Navigate to example.com", type: "browser.goto", payload: { url: "https://example.com" } },
    { label: "Fill form fields", type: "form.fill", payload: { fields: [] } },
    { label: "Submit", type: "form.submit", payload: {} },
  ];
  await postCommand(host, "/automation/queue", { actions });
}
