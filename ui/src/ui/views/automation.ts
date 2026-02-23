import { html } from "lit";

export function renderAutomation() {
  return html`
    <section class="card">
      <div class="card-title">Live Automation Demo</div>
      <div class="card-sub">Dynamic workflows with approval gates and live status.</div>

      <div class="row" style="margin-top: 14px; flex-wrap: wrap; gap: 8px;">
        <div class="pill">
          <span class="statusDot ok"></span>
          <span>Status</span>
          <span class="mono">Idle</span>
        </div>
        <div class="pill">
          <span>Scope</span>
          <span class="mono">Chrome, Notepad</span>
        </div>
        <div class="pill">
          <span>Approval</span>
          <span class="mono">Ask before execute</span>
        </div>
      </div>

      <div class="callout" style="margin-top: 16px;">
        This panel is a demo surface for scripted automation (e.g., AutoHotkey) controlled by
        OpenClaw-generated action queues. Hook it to a local runner to make it live.
      </div>

      <div class="card" style="margin-top: 16px;">
        <div class="card-title">Action Queue</div>
        <div class="card-sub">Next steps to execute</div>
        <ol style="margin: 12px 0 0 18px;">
          <li>Open Chrome</li>
          <li>Navigate to example.com</li>
          <li>Fill form fields</li>
          <li>Submit</li>
        </ol>
      </div>

      <div class="row" style="justify-content: flex-end; gap: 8px; margin-top: 14px;">
        <button class="btn">Approve</button>
        <button class="btn">Skip</button>
        <button class="btn danger">Stop</button>
      </div>
    </section>
  `;
}
