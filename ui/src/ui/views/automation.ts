import { html, nothing } from "lit";
import type { AutomationState } from "../controllers/automation.ts";

export type AutomationProps = {
  state: AutomationState | null;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  baseUrl: string;
  apiKey: string;
  onBaseUrlChange: (next: string) => void;
  onApiKeyChange: (next: string) => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  onApprove: () => void;
  onSkip: () => void;
  onStop: () => void;
  onRunDemo: () => void;
};

export function renderAutomation(props: AutomationProps) {
  const state = props.state;
  const status = state?.status ?? (props.connected ? "connected" : "disconnected");
  const scope = state?.scope?.length ? state.scope.join(", ") : "-";
  const approval = state?.approval ?? "-";
  const queue = state?.queue ?? [];
  const statusClass = props.connected ? "ok" : "warn";

  return html`
    <section class="card">
      <div class="card-title">Live Automation Demo</div>
      <div class="card-sub">Dynamic workflows with approval gates and live status.</div>

      <div class="row" style="margin-top: 14px; flex-wrap: wrap; gap: 8px;">
        <div class="pill">
          <span class="statusDot ${statusClass}"></span>
          <span>Status</span>
          <span class="mono">${status}</span>
        </div>
        <div class="pill">
          <span>Scope</span>
          <span class="mono">${scope}</span>
        </div>
        <div class="pill">
          <span>Approval</span>
          <span class="mono">${approval}</span>
        </div>
      </div>

      ${
        props.error
          ? html`<div class="callout danger" style="margin-top: 12px;">${props.error}</div>`
          : nothing
      }

      <div class="card" style="margin-top: 16px;">
        <div class="card-title">Bridge Settings</div>
        <div class="card-sub">Local WebSocket + REST bridge (Node)</div>
        <div class="form-grid" style="margin-top: 12px;">
          <label class="field">
            <span>Base URL</span>
            <input
              .value=${props.baseUrl}
              placeholder="http://127.0.0.1:3842"
              @input=${(e: Event) => props.onBaseUrlChange((e.target as HTMLInputElement).value)}
            />
          </label>
          <label class="field">
            <span>API Key</span>
            <input
              .value=${props.apiKey}
              type="password"
              placeholder="X-API-Key"
              @input=${(e: Event) => props.onApiKeyChange((e.target as HTMLInputElement).value)}
            />
          </label>
        </div>
        <div class="row" style="margin-top: 10px; gap: 8px;">
          <button class="btn" @click=${props.onConnect} ?disabled=${props.connecting}>
            ${props.connecting ? "Connecting…" : "Connect"}
          </button>
          <button class="btn" @click=${props.onDisconnect} ?disabled=${!props.connected}>
            Disconnect
          </button>
          <button class="btn" @click=${props.onRefresh}>Refresh</button>
          <button class="btn" @click=${props.onRunDemo}>Run Demo</button>
        </div>
      </div>

      <div class="card" style="margin-top: 16px;">
        <div class="card-title">Action Queue</div>
        <div class="card-sub">Next steps to execute</div>
        ${
          queue.length
            ? html`<ol style="margin: 12px 0 0 18px;">
                ${queue.map((item) => html`<li>${item.label}</li>`)}
              </ol>`
            : html`<div class="muted" style="margin-top: 12px;">No queued actions.</div>`
        }
      </div>

      <div class="row" style="justify-content: flex-end; gap: 8px; margin-top: 14px;">
        <button class="btn" @click=${props.onApprove}>Approve</button>
        <button class="btn" @click=${props.onSkip}>Skip</button>
        <button class="btn danger" @click=${props.onStop}>Stop</button>
      </div>
    </section>
  `;
}
