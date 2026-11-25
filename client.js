/* ============================================================================
   NetLab — self-contained network topology simulator
   ----------------------------------------------------------------------------
   Everything lives in this one file: styles, data model, CIDR engine, renderer,
   interaction controller, simulator and the DeepSeek Client plugin wrapper.
   No external fonts, images, CDNs or network requests are used.
   ========================================================================== */
(function () {
  'use strict';

  /* ==========================================================================
     1. Styles
     ========================================================================== */
  const CSS = String.raw`
  .ns-plugin-host {
    width: 100%;
    height: 100%;
    min-height: 560px;
    display: flex;
    overflow: hidden;
  }
  .ns-boot-error {
    width: 100%; height: 100%; display: grid; place-items: center; padding: 24px;
    color: var(--dsw-alias-state-error-primary, #b91c1c); background: var(--dsw-alias-bg-base, #fff);
    font: 13px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center;
  }
  .ns-app {
    --ns-bg: #f3f6fb;
    --ns-surface: #ffffff;
    --ns-surface-2: #f8fafc;
    --ns-surface-3: #eef3fa;
    --ns-border: #dce5f0;
    --ns-border-strong: #c4d2e3;
    --ns-text: #0f1b2d;
    --ns-muted: #64748b;
    --ns-faint: #94a3b8;
    --ns-accent: #2563eb;
    --ns-accent-2: #0ea5e9;
    --ns-accent-soft: #e4efff;
    --ns-on-accent: #ffffff;
    --ns-good: #059669;
    --ns-good-soft: #dcfce7;
    --ns-warn: #d97706;
    --ns-warn-soft: #fef3c7;
    --ns-bad: #dc2626;
    --ns-bad-soft: #fee2e2;
    --ns-grid: rgba(30, 64, 120, .10);
    --ns-shadow: 0 10px 30px rgba(15, 35, 70, .10);
    --ns-shadow-sm: 0 2px 8px rgba(15, 35, 70, .07);
    --ns-input: #ffffff;
    --ns-scrim: rgba(10, 22, 42, .38);
    --ns-canvas: #f8fafd;
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-height: 560px;
    overflow: hidden;
    background: var(--ns-bg);
    color: var(--ns-text);
    color-scheme: light;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    line-height: 1.45;
    -webkit-font-smoothing: antialiased;
  }
  .ns-app[data-theme="dark"] {
    --ns-bg: #080f1c;
    --ns-surface: #0f1a2c;
    --ns-surface-2: #0b1424;
    --ns-surface-3: #16243a;
    --ns-border: #22314a;
    --ns-border-strong: #324562;
    --ns-text: #e7eefb;
    --ns-muted: #93a5bf;
    --ns-faint: #6b7f9c;
    --ns-accent: #61a5ff;
    --ns-accent-2: #38d3f5;
    --ns-accent-soft: #132b4c;
    --ns-on-accent: #04101f;
    --ns-good: #34d399;
    --ns-good-soft: #0b3329;
    --ns-warn: #fbbf24;
    --ns-warn-soft: #3a2b0a;
    --ns-bad: #fb7185;
    --ns-bad-soft: #3c1722;
    --ns-grid: rgba(148, 180, 220, .13);
    --ns-shadow: 0 16px 42px rgba(0, 0, 0, .38);
    --ns-shadow-sm: 0 4px 14px rgba(0, 0, 0, .28);
    --ns-input: #0b1424;
    --ns-scrim: rgba(0, 5, 15, .62);
    --ns-canvas: #0a1322;
    color-scheme: dark;
  }
  .ns-app *, .ns-app *::before, .ns-app *::after { box-sizing: border-box; }
  .ns-app [hidden] { display: none !important; }
  .ns-app button, .ns-app input, .ns-app select, .ns-app textarea { font: inherit; color: inherit; }
  .ns-app button { cursor: pointer; }
  .ns-app button:disabled { cursor: not-allowed; opacity: .38; }
  .ns-app svg { display: block; }
  .ns-app :focus-visible { outline: 2px solid var(--ns-accent); outline-offset: 2px; }
  .ns-app ::selection { background: color-mix(in srgb, var(--ns-accent) 30%, transparent); }
  .ns-sr {
    position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  .ns-app kbd {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 10px; padding: 1px 5px; border: 1px solid var(--ns-border);
    border-bottom-width: 2px; border-radius: 5px; color: var(--ns-muted);
    background: var(--ns-surface-2);
  }

  /* ---------- Top bar ---------- */
  .ns-topbar {
    position: relative; z-index: 30;
    display: flex; align-items: center; gap: 6px;
    min-height: 58px; padding: 8px 12px;
    background: color-mix(in srgb, var(--ns-surface) 94%, transparent);
    border-bottom: 1px solid var(--ns-border);
    backdrop-filter: blur(14px);
    flex-wrap: nowrap; overflow: hidden;
  }
  .ns-brand { display: flex; align-items: center; gap: 9px; padding-right: 8px; flex: 0 0 auto; }
  .ns-brand-mark {
    width: 33px; height: 33px; border-radius: 10px; display: grid; place-items: center;
    color: #fff; background: linear-gradient(135deg, #3b82f6, #06b6d4);
    box-shadow: 0 5px 14px rgba(37, 99, 235, .28);
  }
  .ns-brand-text { display: flex; flex-direction: column; line-height: 1.12; }
  .ns-brand-text strong { font-size: 14px; letter-spacing: -.01em; }
  .ns-brand-text span { font-size: 10px; color: var(--ns-muted); letter-spacing: .02em; }
  .ns-topgroup { display: flex; align-items: center; gap: 3px; padding: 3px; border-radius: 10px; background: var(--ns-surface-2); border: 1px solid var(--ns-border); }
  .ns-topbar .ns-sep { width: 1px; height: 24px; background: var(--ns-border); margin: 0 3px; flex: 0 0 auto; }
  .ns-spacer { flex: 1 1 auto; min-width: 8px; }
  .ns-btn {
    position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    height: 32px; min-width: 32px; padding: 0 9px; border-radius: 8px;
    border: 1px solid transparent; background: transparent; color: var(--ns-muted);
    font-size: 12px; font-weight: 550; white-space: nowrap;
    transition: background .15s ease, color .15s ease, border-color .15s ease, transform .1s ease;
  }
  .ns-btn:hover:not(:disabled) { background: var(--ns-surface-3); color: var(--ns-text); }
  .ns-btn:active:not(:disabled) { transform: translateY(1px); }
  .ns-btn[aria-pressed="true"], .ns-btn.is-active {
    background: var(--ns-accent-soft); color: var(--ns-accent); border-color: color-mix(in srgb, var(--ns-accent) 22%, transparent);
  }
  .ns-btn.icon-only { width: 32px; padding: 0; }
  .ns-btn.primary { background: var(--ns-accent); color: var(--ns-on-accent); border-color: transparent; box-shadow: 0 4px 12px color-mix(in srgb, var(--ns-accent) 30%, transparent); }
  .ns-btn.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--ns-accent) 88%, #000); color: var(--ns-on-accent); }
  .ns-btn.danger { color: var(--ns-bad); }
  .ns-btn.danger:hover:not(:disabled) { background: var(--ns-bad-soft); color: var(--ns-bad); }
  .ns-btn.ghost { border-color: var(--ns-border); background: var(--ns-surface); }
  .ns-btn.ghost:hover:not(:disabled) { background: var(--ns-surface-2); }
  .ns-btn.sm { height: 27px; min-width: 27px; font-size: 11px; padding: 0 7px; border-radius: 7px; }
  .ns-btn svg { width: 16px; height: 16px; flex: 0 0 auto; }
  .ns-btn.sm svg { width: 14px; height: 14px; }
  .ns-btn .ns-label { overflow: hidden; text-overflow: ellipsis; }
  .ns-badge-count {
    min-width: 16px; height: 16px; border-radius: 8px; padding: 0 4px; display: inline-grid; place-items: center;
    font-size: 9.5px; font-weight: 700; background: var(--ns-warn-soft); color: var(--ns-warn);
  }
  .ns-badge-count.ok { background: var(--ns-good-soft); color: var(--ns-good); }
  .ns-badge-count.bad { background: var(--ns-bad-soft); color: var(--ns-bad); }
  .ns-zoom-label { min-width: 39px; text-align: center; font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--ns-muted); }
  .ns-mobile-only { display: none !important; }

  /* ---------- Main layout ---------- */
  .ns-main {
    display: grid; grid-template-columns: 184px minmax(0, 1fr) 304px;
    min-height: 0; flex: 1 1 auto; overflow: hidden;
  }
  .ns-left, .ns-inspector {
    background: var(--ns-surface); min-height: 0; display: flex; flex-direction: column; overflow: hidden;
  }
  .ns-left { border-right: 1px solid var(--ns-border); }
  .ns-inspector { border-left: 1px solid var(--ns-border); }
  .ns-panel-scroll { overflow-y: auto; overflow-x: hidden; min-height: 0; flex: 1 1 auto; scrollbar-width: thin; scrollbar-color: var(--ns-border-strong) transparent; }
  .ns-panel-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
  .ns-panel-scroll::-webkit-scrollbar-thumb { background: var(--ns-border-strong); border-radius: 8px; border: 2px solid var(--ns-surface); }
  .ns-panel-head {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 14px 14px 8px;
  }
  .ns-panel-head h2 { margin: 0; font-size: 10.5px; letter-spacing: .09em; text-transform: uppercase; color: var(--ns-faint); font-weight: 700; }
  .ns-panel-head .ns-hint { font-size: 10px; color: var(--ns-faint); }
  .ns-panel-section { border-top: 1px solid var(--ns-border); padding: 12px 10px; }
  .ns-panel-section:first-child { border-top: 0; }
  .ns-panel-section-title {
    display: flex; align-items: center; justify-content: space-between; padding: 0 4px 8px;
    font-size: 10px; text-transform: uppercase; letter-spacing: .08em; color: var(--ns-faint); font-weight: 700;
  }

  /* ---------- Palette ---------- */
  .ns-device-list { display: grid; gap: 4px; padding: 2px 6px 4px; }
  .ns-palette-item {
    display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 8px;
    border: 1px solid transparent; border-radius: 9px; background: transparent;
    color: var(--ns-text); text-align: left; cursor: grab;
    transition: background .14s ease, border-color .14s ease, transform .14s ease;
  }
  .ns-palette-item:hover { background: var(--ns-surface-2); border-color: var(--ns-border); }
  .ns-palette-item:active { cursor: grabbing; transform: scale(.985); }
  .ns-palette-icon {
    width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; flex: 0 0 auto;
    background: var(--ns-surface-2); border: 1px solid var(--ns-border);
  }
  .ns-palette-icon svg { width: 18px; height: 18px; }
  .ns-palette-copy { display: flex; flex-direction: column; line-height: 1.18; min-width: 0; }
  .ns-palette-copy strong { font-size: 12px; font-weight: 600; }
  .ns-palette-copy span { font-size: 9.5px; color: var(--ns-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-side-list { display: grid; gap: 3px; padding: 0 4px; }
  .ns-side-row {
    display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 7px; border-radius: 7px;
    border: 1px solid transparent; background: transparent; text-align: left; color: var(--ns-text);
  }
  .ns-side-row:hover { background: var(--ns-surface-2); border-color: var(--ns-border); }
  .ns-side-row.is-active { background: var(--ns-accent-soft); border-color: color-mix(in srgb, var(--ns-accent) 24%, transparent); }
  .ns-chip-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 0 2px color-mix(in srgb, currentColor 14%, transparent); }
  .ns-side-main { min-width: 0; flex: 1 1 auto; display: flex; flex-direction: column; line-height: 1.2; }
  .ns-side-main strong { font-size: 11.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-side-main small { font-size: 9.5px; color: var(--ns-faint); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-side-count { font-size: 9.5px; color: var(--ns-faint); padding: 1px 5px; border-radius: 6px; background: var(--ns-surface-2); flex: 0 0 auto; }
  .ns-add-mini { width: 22px; height: 22px; border-radius: 6px; border: 1px solid var(--ns-border); background: var(--ns-surface); color: var(--ns-muted); display: grid; place-items: center; }
  .ns-add-mini:hover { background: var(--ns-surface-3); color: var(--ns-text); }
  .ns-add-mini svg { width: 13px; height: 13px; }

  /* ---------- Canvas ---------- */
  .ns-center { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--ns-canvas); }
  .ns-canvas-shell {
    position: relative; flex: 1 1 auto; min-height: 260px; overflow: hidden; touch-action: none;
    background-color: var(--ns-canvas);
    background-image: radial-gradient(circle at 1px 1px, var(--ns-grid) 1.1px, transparent 1.2px);
    background-size: var(--ns-grid-size, 24px) var(--ns-grid-size, 24px);
    background-position: var(--ns-grid-x, 0) var(--ns-grid-y, 0);
  }
  .ns-canvas { width: 100%; height: 100%; display: block; user-select: none; touch-action: none; }
  .ns-canvas-shell.grid-hidden { background-image: none; }
  .ns-canvas.is-pan { cursor: grab; }
  .ns-canvas.is-panning { cursor: grabbing; }
  .ns-canvas.is-zone { cursor: crosshair; }
  .ns-canvas.is-ping { cursor: crosshair; }
  .ns-canvas.is-duplicating { cursor: copy; }
  .ns-canvas.is-zone-moving { cursor: move; }
  .ns-canvas.is-resizing { cursor: nwse-resize; }
  .ns-canvas.is-connecting { cursor: crosshair; }
  .ns-world { transform-origin: 0 0; }
  .ns-zone-body { transition: opacity .15s ease; cursor: move; }
  .ns-zone:hover .ns-zone-body { opacity: .9; }
  .ns-zone.is-selected .ns-zone-outline { stroke-width: 2.4; }
  .ns-zone-resize-handle {
    fill: var(--ns-surface); stroke: var(--ns-accent); stroke-width: 1.5;
    filter: drop-shadow(0 1px 3px rgba(15, 35, 70, .22));
    transition: fill .12s ease, stroke-width .12s ease;
  }
  .ns-zone-resize-handle:hover { fill: var(--ns-accent); stroke-width: 2; }
  .ns-zone-title { font-size: 12px; font-weight: 650; letter-spacing: -.01em; pointer-events: none; }
  .ns-zone-sub { font-size: 9.5px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; pointer-events: none; opacity: .9; }
  .ns-zone-handle { cursor: pointer; }
  .ns-zone-warning { pointer-events: none; }
  .ns-link-hit { fill: none; stroke: transparent; stroke-width: 16; cursor: pointer; }
  .ns-link-line { fill: none; stroke-width: 2.1; stroke-linecap: round; transition: stroke .15s ease, stroke-width .15s ease; pointer-events: none; }
  .ns-link.is-selected .ns-link-line { stroke-width: 3.2; }
  .ns-link:focus-visible .ns-link-line { stroke: var(--ns-accent); stroke-width: 3.4; }
  .ns-link.is-down .ns-link-line { stroke-dasharray: 5 5; }
  .ns-link-pulse { fill: none; stroke-width: 2; stroke-dasharray: 2 8; opacity: 0; pointer-events: none; }
  .ns-link.is-sim .ns-link-line { stroke: var(--ns-accent-2) !important; stroke-width: 3.4; filter: drop-shadow(0 0 4px color-mix(in srgb, var(--ns-accent-2) 60%, transparent)); }
  .ns-port-label rect { fill: var(--ns-surface); stroke: var(--ns-border); }
  .ns-port-label text { font-size: 8.5px; fill: var(--ns-muted); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .ns-port-label { pointer-events: none; opacity: .95; }
  .ns-device { cursor: default; }
  .ns-device .ns-device-body { fill: var(--ns-surface); stroke: var(--ns-border-strong); stroke-width: 1.2; filter: drop-shadow(0 5px 9px rgba(15, 35, 70, .10)); transition: filter .15s ease; }
  .ns-app[data-theme="dark"] .ns-device .ns-device-body { filter: drop-shadow(0 7px 14px rgba(0, 0, 0, .34)); }
  .ns-device:hover .ns-device-body { filter: drop-shadow(0 8px 18px rgba(15, 35, 70, .18)); }
  .ns-device.is-selected .ns-device-body,
  .ns-device:focus-visible .ns-device-body { stroke: var(--ns-accent); stroke-width: 2.2; }
  .ns-device.is-source .ns-device-body { stroke: var(--ns-good); stroke-width: 2.2; }
  .ns-device.is-target .ns-device-body { stroke: var(--ns-warn); stroke-width: 2.2; }
  .ns-device.is-down { opacity: .62; }
  .ns-device.is-down .ns-device-body { stroke-dasharray: 5 4; }
  .ns-device-name { font-size: 12.5px; font-weight: 650; fill: var(--ns-text); pointer-events: none; }
  .ns-device-kind { font-size: 9.5px; fill: var(--ns-faint); letter-spacing: .02em; pointer-events: none; }
  .ns-device-ip { font-size: 10px; fill: var(--ns-muted); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; pointer-events: none; }
  .ns-device-badge rect { fill: var(--ns-surface-2); stroke: var(--ns-border); }
  .ns-device-badge text { font-size: 8.5px; fill: var(--ns-muted); font-weight: 650; pointer-events: none; }
  .ns-device-off rect { fill: var(--ns-bad-soft); stroke: color-mix(in srgb, var(--ns-bad) 30%, transparent); }
  .ns-device-off text { font-size: 8px; font-weight: 800; fill: var(--ns-bad); letter-spacing: .04em; pointer-events: none; }
  .ns-device-icon { pointer-events: none; }
  .ns-port { cursor: crosshair; transition: r .12s ease, fill .12s ease; }
  .ns-port:hover { r: 6.2; fill: var(--ns-accent) !important; }
  .ns-port.is-used { fill: var(--ns-surface-3) !important; }
  .ns-port.is-connectable { animation: ns-port-pulse 1.2s ease-in-out infinite; }
  @keyframes ns-port-pulse { 0%,100% { stroke-width: 1.5; } 50% { stroke-width: 3; } }
  .ns-marquee { fill: color-mix(in srgb, var(--ns-accent) 10%, transparent); stroke: var(--ns-accent); stroke-width: 1; stroke-dasharray: 4 3; pointer-events: none; }
  .ns-temp-link { stroke: var(--ns-accent); stroke-width: 2; stroke-dasharray: 5 4; fill: none; pointer-events: none; }
  .ns-sim-path { fill: none; stroke: var(--ns-accent-2); stroke-width: 2.4; stroke-dasharray: 5 5; opacity: .8; pointer-events: none; }
  .ns-packet { fill: var(--ns-accent-2); filter: drop-shadow(0 0 6px var(--ns-accent-2)); pointer-events: none; }
  .ns-packet-ring { fill: none; stroke: var(--ns-accent-2); stroke-width: 1.4; opacity: .55; pointer-events: none; }
  .ns-hop-flash { fill: none; stroke: var(--ns-accent-2); stroke-width: 2; opacity: 0; pointer-events: none; }
  .ns-hop-flash.on { animation: ns-hop-flash .6s ease; }
  @keyframes ns-hop-flash { 0% { opacity: .95; r: 18; } 100% { opacity: 0; r: 42; } }

  /* Floating canvas chrome */
  .ns-canvas-chrome { position: absolute; z-index: 5; display: flex; align-items: center; gap: 4px; }
  .ns-canvas-chrome.top-left { top: 12px; left: 12px; }
  .ns-canvas-chrome.bottom-left { bottom: 12px; left: 12px; }
  .ns-canvas-chrome.bottom-right { bottom: 12px; right: 12px; }
  .ns-floating {
    display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 9px;
    background: color-mix(in srgb, var(--ns-surface) 92%, transparent); border: 1px solid var(--ns-border);
    box-shadow: var(--ns-shadow-sm); backdrop-filter: blur(10px);
  }
  .ns-floating .ns-btn { height: 28px; min-width: 28px; }
  .ns-hint-pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px; border-radius: 8px;
    background: color-mix(in srgb, var(--ns-surface) 92%, transparent); border: 1px solid var(--ns-border);
    box-shadow: var(--ns-shadow-sm); color: var(--ns-muted); font-size: 10.5px; backdrop-filter: blur(10px);
  }
  .ns-hint-pill svg { width: 13px; height: 13px; }
  .ns-empty {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    pointer-events: none; padding: 24px;
  }
  .ns-empty-card {
    max-width: 360px; width: 100%; padding: 24px; border-radius: 18px; text-align: center;
    background: color-mix(in srgb, var(--ns-surface) 88%, transparent); border: 1px solid var(--ns-border);
    box-shadow: var(--ns-shadow); backdrop-filter: blur(12px); pointer-events: auto;
    animation: ns-rise .35s ease both;
  }
  .ns-empty-icon { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 16px; display: grid; place-items: center; background: var(--ns-accent-soft); color: var(--ns-accent); }
  .ns-empty-icon svg { width: 28px; height: 28px; }
  .ns-empty-card h3 { margin: 0 0 4px; font-size: 17px; letter-spacing: -.02em; }
  .ns-empty-card p { margin: 0 0 16px; font-size: 12px; color: var(--ns-muted); line-height: 1.5; }
  .ns-empty-actions { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
  @keyframes ns-rise { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: none; } }
  .ns-toast-stack { position: absolute; z-index: 100; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; flex-direction: column; gap: 6px; pointer-events: none; align-items: center; }
  .ns-toast {
    display: flex; align-items: center; gap: 8px; max-width: min(440px, 80vw); padding: 8px 12px; border-radius: 9px;
    background: color-mix(in srgb, var(--ns-text) 92%, transparent); color: var(--ns-surface);
    box-shadow: var(--ns-shadow); font-size: 11.5px; font-weight: 500; animation: ns-toast-in .2s ease both;
  }
  .ns-app[data-theme="dark"] .ns-toast { background: #e7eefb; color: #0a1322; }
  .ns-toast svg { width: 14px; height: 14px; flex: 0 0 auto; }
  @keyframes ns-toast-in { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }

  /* ---------- Console ---------- */
  .ns-console {
    border-top: 1px solid var(--ns-border); background: var(--ns-surface); flex: 0 0 auto;
    display: flex; flex-direction: column; max-height: 224px; min-height: 44px; transition: max-height .2s ease;
  }
  .ns-console.is-collapsed { max-height: 46px; }
  .ns-console-head {
    display: flex; align-items: center; gap: 8px; min-height: 45px; padding: 6px 10px 6px 13px;
    flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none;
  }
  .ns-console-head::-webkit-scrollbar { display: none; }
  .ns-console-title { display: flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--ns-faint); flex: 0 0 auto; }
  .ns-console-title svg { width: 15px; height: 15px; color: var(--ns-accent); }
  .ns-console-controls { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
  .ns-select, .ns-input {
    height: 29px; border-radius: 7px; border: 1px solid var(--ns-border); background: var(--ns-input);
    padding: 0 8px; color: var(--ns-text); font-size: 11px; min-width: 0;
    transition: border-color .14s ease, box-shadow .14s ease;
  }
  .ns-select:hover, .ns-input:hover { border-color: var(--ns-border-strong); }
  .ns-select:focus, .ns-input:focus { border-color: var(--ns-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ns-accent) 16%, transparent); outline: 0; }
  .ns-input::placeholder { color: var(--ns-faint); }
  .ns-input.invalid { border-color: var(--ns-bad); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ns-bad) 13%, transparent); }
  .ns-console-body { min-height: 0; overflow: auto; padding: 0 13px 10px; border-top: 1px solid var(--ns-border); scrollbar-width: thin; }
  .ns-console.is-collapsed .ns-console-body { display: none; }
  .ns-result-empty { padding: 12px 2px 8px; color: var(--ns-faint); font-size: 11px; display: flex; align-items: center; gap: 8px; }
  .ns-result-empty svg { width: 16px; height: 16px; }
  .ns-result-card { margin-top: 9px; border: 1px solid var(--ns-border); border-radius: 10px; overflow: hidden; }
  .ns-result-card.ok { border-color: color-mix(in srgb, var(--ns-good) 35%, var(--ns-border)); }
  .ns-result-card.fail { border-color: color-mix(in srgb, var(--ns-bad) 35%, var(--ns-border)); }
  .ns-result-head { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; background: var(--ns-surface-2); }
  .ns-result-card.ok .ns-result-head { background: color-mix(in srgb, var(--ns-good-soft) 45%, var(--ns-surface-2)); }
  .ns-result-card.fail .ns-result-head { background: color-mix(in srgb, var(--ns-bad-soft) 40%, var(--ns-surface-2)); }
  .ns-result-icon { width: 29px; height: 29px; border-radius: 8px; display: grid; place-items: center; flex: 0 0 auto; background: var(--ns-surface); }
  .ns-result-card.ok .ns-result-icon { color: var(--ns-good); background: var(--ns-good-soft); }
  .ns-result-card.fail .ns-result-icon { color: var(--ns-bad); background: var(--ns-bad-soft); }
  .ns-result-icon svg { width: 17px; height: 17px; }
  .ns-result-copy { min-width: 0; flex: 1 1 auto; }
  .ns-result-copy strong { display: block; font-size: 12.5px; }
  .ns-result-copy p { margin: 2px 0 0; font-size: 11px; color: var(--ns-muted); }
  .ns-result-copy p.bad { color: var(--ns-bad); font-weight: 550; }
  .ns-result-meta { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; color: var(--ns-faint); font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .ns-hops { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; padding: 8px 12px; }
  .ns-hop {
    display: inline-flex; align-items: center; gap: 5px; padding: 3px 6px 3px 5px; border-radius: 6px;
    background: var(--ns-surface-2); border: 1px solid var(--ns-border); font-size: 10px; color: var(--ns-muted);
  }
  .ns-hop b { color: var(--ns-text); font-weight: 600; }
  .ns-hop .ns-hop-num { width: 14px; height: 14px; border-radius: 4px; display: grid; place-items: center; font-size: 8.5px; background: var(--ns-surface-3); color: var(--ns-faint); }
  .ns-hop-arrow { color: var(--ns-faint); flex: 0 0 auto; }
  .ns-hop-arrow svg { width: 12px; height: 12px; }
  .ns-log { margin-top: 8px; border-top: 1px dashed var(--ns-border); padding-top: 6px; display: grid; gap: 1px; }
  .ns-log-row { display: flex; gap: 8px; align-items: baseline; padding: 2px 0; font-size: 10px; color: var(--ns-muted); }
  .ns-log-row time { color: var(--ns-faint); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; flex: 0 0 auto; }
  .ns-log-row .ok { color: var(--ns-good); }
  .ns-log-row .bad { color: var(--ns-bad); }
  .ns-console-chevron { transition: transform .2s ease; }
  .ns-console.is-collapsed .ns-console-chevron { transform: rotate(180deg); }

  /* ---------- Inspector ---------- */
  .ns-inspector-head { display: flex; align-items: flex-start; gap: 10px; padding: 14px 14px 10px; border-bottom: 1px solid var(--ns-border); }
  .ns-inspector-head .ns-entity-icon { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; flex: 0 0 auto; background: var(--ns-surface-2); border: 1px solid var(--ns-border); }
  .ns-entity-icon svg { width: 21px; height: 21px; }
  .ns-inspector-title { min-width: 0; flex: 1 1 auto; }
  .ns-inspector-title h2 { margin: 0; font-size: 14px; letter-spacing: -.015em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-inspector-title p { margin: 2px 0 0; font-size: 10.5px; color: var(--ns-muted); }
  .ns-inspector-body { padding: 12px 14px 24px; }
  .ns-inspector-body > * + * { margin-top: 14px; }
  .ns-section-label { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 7px; font-size: 9.5px; text-transform: uppercase; letter-spacing: .08em; font-weight: 750; color: var(--ns-faint); }
  .ns-field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .ns-field-grid .span-2 { grid-column: 1 / -1; }
  .ns-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .ns-field > label { font-size: 10px; color: var(--ns-muted); font-weight: 600; }
  .ns-field > label .opt { color: var(--ns-faint); font-weight: 400; }
  .ns-field .ns-input, .ns-field .ns-select { width: 100%; height: 31px; font-size: 11.5px; }
  .ns-field .ns-input.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10.8px; }
  .ns-field-error { color: var(--ns-bad); font-size: 9.5px; line-height: 1.35; }
  .ns-field-hint { color: var(--ns-faint); font-size: 9.5px; }
  .ns-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 9px; border: 1px solid var(--ns-border); border-radius: 9px; background: var(--ns-surface-2); }
  .ns-row-copy { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .ns-row-copy strong { font-size: 11.5px; font-weight: 600; }
  .ns-row-copy span { font-size: 9.5px; color: var(--ns-faint); }
  .ns-switch { position: relative; width: 34px; height: 19px; border-radius: 999px; border: 1px solid var(--ns-border-strong); background: var(--ns-surface-3); flex: 0 0 auto; padding: 0; transition: background .16s ease, border-color .16s ease; }
  .ns-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: var(--ns-surface); box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: transform .16s ease; }
  .ns-switch[aria-checked="true"] { background: var(--ns-accent); border-color: var(--ns-accent); }
  .ns-switch[aria-checked="true"]::after { transform: translateX(15px); background: #fff; }
  .ns-app[data-theme="dark"] .ns-switch[aria-checked="true"]::after { background: #061321; }
  .ns-switch.sm { width: 29px; height: 17px; }
  .ns-switch.sm::after { width: 11px; height: 11px; }
  .ns-switch.sm[aria-checked="true"]::after { transform: translateX(12px); }
  .ns-warning-list { display: grid; gap: 5px; }
  .ns-warning {
    display: flex; align-items: flex-start; gap: 7px; padding: 7px 8px; border-radius: 7px; font-size: 10px; line-height: 1.35;
    border: 1px solid color-mix(in srgb, var(--ns-warn) 30%, var(--ns-border)); background: var(--ns-warn-soft); color: var(--ns-warn);
  }
  .ns-warning.error { border-color: color-mix(in srgb, var(--ns-bad) 30%, var(--ns-border)); background: var(--ns-bad-soft); color: var(--ns-bad); }
  .ns-warning svg { width: 13px; height: 13px; flex: 0 0 auto; margin-top: 1px; }
  .ns-warning strong { font-weight: 700; }
  .ns-ports { border: 1px solid var(--ns-border); border-radius: 9px; overflow: hidden; }
  .ns-port-row { display: grid; grid-template-columns: minmax(54px, 1fr) 62px 68px 22px; gap: 5px; align-items: center; padding: 6px 7px; border-top: 1px solid var(--ns-border); }
  .ns-port-row:first-child { border-top: 0; }
  .ns-port-row.header { background: var(--ns-surface-2); font-size: 8.5px; color: var(--ns-faint); text-transform: uppercase; letter-spacing: .05em; font-weight: 700; padding-top: 5px; padding-bottom: 5px; }
  .ns-port-row .ns-input, .ns-port-row .ns-select { height: 26px; font-size: 9.5px; padding: 0 5px; }
  .ns-port-name { font-size: 9.5px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--ns-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ns-port-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; }
  .ns-rule-list { display: grid; gap: 4px; }
  .ns-rule {
    display: grid; grid-template-columns: 18px 42px minmax(0,1fr) 58px; gap: 5px; align-items: center;
    padding: 6px 7px; border: 1px solid var(--ns-border); border-radius: 7px; background: var(--ns-surface-2); font-size: 9.5px;
  }
  .ns-rule .num { color: var(--ns-faint); text-align: center; font-family: ui-monospace, monospace; font-size: 9px; }
  .ns-rule .action { display: inline-grid; place-items: center; padding: 2px 0; border-radius: 4px; font-size: 8px; font-weight: 800; letter-spacing: .04em; }
  .ns-rule .action.allow { color: var(--ns-good); background: var(--ns-good-soft); }
  .ns-rule .action.deny { color: var(--ns-bad); background: var(--ns-bad-soft); }
  .ns-rule-copy { min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
  .ns-rule-copy b { font-weight: 600; color: var(--ns-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-rule-copy span { color: var(--ns-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-rule-actions { display: flex; gap: 1px; }
  .ns-rule-actions .ns-btn { width: 20px; height: 20px; min-width: 20px; padding: 0; }
  .ns-rule-actions svg { width: 11px; height: 11px; }
  .ns-empty-inspector { padding: 20px 4px; text-align: center; color: var(--ns-faint); font-size: 10.5px; }
  .ns-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .ns-stat { padding: 9px 10px; border-radius: 9px; background: var(--ns-surface-2); border: 1px solid var(--ns-border); }
  .ns-stat strong { display: block; font-size: 16px; line-height: 1.1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .ns-stat span { font-size: 9px; color: var(--ns-faint); text-transform: uppercase; letter-spacing: .06em; }
  .ns-calc { border: 1px solid var(--ns-border); border-radius: 9px; overflow: hidden; }
  .ns-calc-row { display: flex; justify-content: space-between; gap: 8px; padding: 5px 9px; font-size: 9.5px; border-top: 1px solid var(--ns-border); }
  .ns-calc-row:first-child { border-top: 0; }
  .ns-calc-row span { color: var(--ns-faint); }
  .ns-calc-row b { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-weight: 500; color: var(--ns-text); text-align: right; }
  .ns-actions { display: flex; gap: 6px; flex-wrap: wrap; }
  .ns-actions .ns-btn { flex: 1 1 auto; }
  .ns-callout { padding: 10px 11px; border-radius: 9px; background: var(--ns-accent-soft); border: 1px solid color-mix(in srgb, var(--ns-accent) 20%, transparent); font-size: 10.5px; color: var(--ns-text); line-height: 1.45; }
  .ns-callout b { color: var(--ns-accent); }
  .ns-checklist { display: grid; gap: 6px; }
  .ns-checkline { display: flex; align-items: flex-start; gap: 7px; font-size: 10.5px; color: var(--ns-muted); }
  .ns-checkline svg { width: 13px; height: 13px; color: var(--ns-good); flex: 0 0 auto; margin-top: 1px; }

  /* ---------- Modals ---------- */
  .ns-modal-layer { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .ns-modal-backdrop { position: absolute; inset: 0; background: var(--ns-scrim); backdrop-filter: blur(3px); animation: ns-fade .16s ease both; }
  .ns-modal {
    position: relative; z-index: 1; width: min(560px, 94%); max-height: 86%; display: flex; flex-direction: column;
    background: var(--ns-surface); border: 1px solid var(--ns-border); border-radius: 15px;
    box-shadow: 0 24px 70px rgba(0, 0, 0, .28); animation: ns-modal-in .18s ease both; overflow: hidden;
  }
  .ns-modal.wide { width: min(720px, 94%); }
  .ns-modal.narrow { width: min(430px, 92%); }
  .ns-modal-head { display: flex; align-items: flex-start; gap: 12px; padding: 16px 18px 12px; border-bottom: 1px solid var(--ns-border); }
  .ns-modal-head .ns-entity-icon { width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; flex: 0 0 auto; background: var(--ns-accent-soft); color: var(--ns-accent); }
  .ns-modal-head .ns-entity-icon svg { width: 18px; height: 18px; }
  .ns-modal-title { flex: 1 1 auto; min-width: 0; }
  .ns-modal-title h2 { margin: 0; font-size: 15px; letter-spacing: -.018em; }
  .ns-modal-title p { margin: 2px 0 0; font-size: 10.5px; color: var(--ns-muted); }
  .ns-modal-close { width: 27px; height: 27px; min-width: 27px; border-radius: 7px; border: 1px solid transparent; background: transparent; color: var(--ns-muted); display: grid; place-items: center; }
  .ns-modal-close:hover { background: var(--ns-surface-3); color: var(--ns-text); }
  .ns-modal-body { padding: 16px 18px; overflow-y: auto; min-height: 0; }
  .ns-modal-foot { display: flex; justify-content: flex-end; gap: 8px; padding: 11px 18px; border-top: 1px solid var(--ns-border); background: var(--ns-surface-2); }
  .ns-modal-foot .ns-btn { min-width: 76px; }
  .ns-modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ns-modal-grid .span-2 { grid-column: 1 / -1; }
  .ns-modal-error { display: none; margin-top: 10px; padding: 8px 10px; border-radius: 7px; background: var(--ns-bad-soft); border: 1px solid color-mix(in srgb, var(--ns-bad) 30%, transparent); color: var(--ns-bad); font-size: 10.5px; }
  .ns-modal-error.show { display: block; }
  .ns-modal-hint { margin-top: 9px; color: var(--ns-faint); font-size: 10px; line-height: 1.45; }
  .ns-color-field { display: flex; gap: 7px; align-items: center; }
  .ns-color-field input[type="color"] { width: 35px; height: 31px; border: 1px solid var(--ns-border); border-radius: 7px; padding: 2px; background: var(--ns-input); cursor: pointer; }
  .ns-template-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .ns-template-card {
    display: flex; flex-direction: column; text-align: left; gap: 7px; padding: 13px; border-radius: 11px;
    border: 1px solid var(--ns-border); background: var(--ns-surface-2); color: var(--ns-text); min-height: 130px;
    transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
  }
  .ns-template-card:hover { border-color: color-mix(in srgb, var(--ns-accent) 40%, var(--ns-border)); transform: translateY(-2px); box-shadow: var(--ns-shadow-sm); }
  .ns-template-thumb { height: 40px; border-radius: 7px; background: var(--ns-surface); border: 1px solid var(--ns-border); display: flex; align-items: center; justify-content: center; color: var(--ns-accent); }
  .ns-template-thumb svg { width: 50px; height: 28px; }
  .ns-template-card strong { font-size: 11.5px; }
  .ns-template-card span { font-size: 9.5px; color: var(--ns-faint); line-height: 1.4; }
  .ns-vlan-list { display: grid; gap: 6px; margin-bottom: 14px; }
  .ns-vlan-row { display: grid; grid-template-columns: 23px 48px minmax(0,1fr) 36px 26px; gap: 6px; align-items: center; padding: 6px 7px; border: 1px solid var(--ns-border); border-radius: 8px; background: var(--ns-surface-2); }
  .ns-vlan-id { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; font-weight: 650; color: var(--ns-muted); }
  .ns-vlan-row .ns-input { height: 26px; font-size: 10px; }
  .ns-rule-builder { display: grid; gap: 10px; }
  .ns-rule-builder .ns-field { gap: 5px; }
  .ns-rule-builder .ns-input, .ns-rule-builder .ns-select { width: 100%; height: 32px; font-size: 11px; }
  .ns-save-local {
    display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 11px 12px; margin-bottom: 11px;
    border: 1px solid color-mix(in srgb, var(--ns-accent) 25%, var(--ns-border)); border-radius: 11px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--ns-accent-soft) 58%, var(--ns-surface-2)), var(--ns-surface-2));
  }
  .ns-save-icon { width: 33px; height: 33px; border-radius: 9px; display: grid; place-items: center; flex: 0 0 auto; color: var(--ns-accent); background: var(--ns-surface); border: 1px solid color-mix(in srgb, var(--ns-accent) 22%, var(--ns-border)); }
  .ns-save-icon svg { width: 18px; height: 18px; }
  .ns-save-copy { min-width: 150px; flex: 1 1 170px; display: flex; flex-direction: column; gap: 1px; }
  .ns-save-copy strong { font-size: 11.5px; }
  .ns-save-copy span { font-size: 9.5px; color: var(--ns-muted); line-height: 1.35; }
  .ns-save-form { display: flex; align-items: center; gap: 6px; flex: 1 1 250px; max-width: 330px; margin-left: auto; }
  .ns-save-form .ns-input { flex: 1 1 auto; min-width: 0; height: 31px; }
  .ns-export-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .ns-export-card { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 10px; border: 1px solid var(--ns-border); background: var(--ns-surface-2); text-align: left; color: var(--ns-text); }
  .ns-export-card:hover { border-color: var(--ns-accent); background: var(--ns-surface); }
  .ns-export-card svg { width: 20px; height: 20px; color: var(--ns-accent); flex: 0 0 auto; margin-top: 1px; }
  .ns-export-card strong { display: block; font-size: 11.5px; }
  .ns-export-card span { display: block; margin-top: 2px; font-size: 9.5px; color: var(--ns-faint); line-height: 1.35; }
  .ns-recent { margin-top: 16px; padding-top: 13px; border-top: 1px solid var(--ns-border); }
  .ns-recent-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
  .ns-recent-head h3 { margin: 0; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ns-faint); }
  .ns-recent-head span { font-size: 9.5px; color: var(--ns-faint); }
  .ns-recent-list { display: grid; gap: 5px; }
  .ns-recent-row { display: flex; align-items: center; gap: 9px; padding: 7px 8px; border: 1px solid var(--ns-border); border-radius: 9px; background: var(--ns-surface-2); }
  .ns-recent-row.is-auto { border-color: color-mix(in srgb, var(--ns-accent) 24%, var(--ns-border)); background: color-mix(in srgb, var(--ns-accent-soft) 35%, var(--ns-surface-2)); }
  .ns-recent-icon { width: 29px; height: 29px; border-radius: 8px; display: grid; place-items: center; flex: 0 0 auto; color: var(--ns-accent); background: var(--ns-surface); border: 1px solid var(--ns-border); }
  .ns-recent-icon svg { width: 15px; height: 15px; }
  .ns-recent-copy { min-width: 0; flex: 1 1 auto; display: flex; flex-direction: column; gap: 1px; }
  .ns-recent-copy strong { font-size: 11px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-recent-copy span { font-size: 9.5px; color: var(--ns-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-recent-actions { display: flex; align-items: center; gap: 3px; flex: 0 0 auto; }
  .ns-recent-actions .ns-btn { height: 25px; padding: 0 7px; font-size: 9.5px; }
  .ns-recent-badge { font-size: 8px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--ns-accent); background: var(--ns-accent-soft); border-radius: 4px; padding: 2px 5px; flex: 0 0 auto; }
  .ns-recent-empty { display: flex; align-items: center; gap: 7px; padding: 10px 2px 2px; color: var(--ns-faint); font-size: 10px; }
  .ns-recent-empty svg { width: 14px; height: 14px; flex: 0 0 auto; }
  .ns-onboard { text-align: center; padding: 6px 6px 2px; }
  .ns-onboard-badge { width: 58px; height: 58px; margin: 0 auto 12px; border-radius: 17px; display: grid; place-items: center; color: #fff; background: linear-gradient(135deg, #3b82f6, #06b6d4); box-shadow: 0 9px 24px rgba(37, 99, 235, .28); }
  .ns-onboard-badge svg { width: 29px; height: 29px; }
  .ns-onboard h2 { margin: 0 0 5px; font-size: 20px; letter-spacing: -.03em; }
  .ns-onboard > p { margin: 0 auto 17px; max-width: 390px; font-size: 11.5px; color: var(--ns-muted); line-height: 1.55; }
  .ns-onboard-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: left; margin-bottom: 18px; }
  .ns-onboard-step { padding: 10px; border-radius: 9px; background: var(--ns-surface-2); border: 1px solid var(--ns-border); }
  .ns-onboard-step svg { width: 17px; height: 17px; color: var(--ns-accent); margin-bottom: 5px; }
  .ns-onboard-step strong { display: block; font-size: 10.5px; }
  .ns-onboard-step span { display: block; margin-top: 2px; font-size: 9.5px; color: var(--ns-faint); line-height: 1.35; }
  .ns-onboard-actions { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
  .ns-checks-list { display: grid; gap: 6px; }
  .ns-check-item { display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border-radius: 8px; background: var(--ns-surface-2); border: 1px solid var(--ns-border); font-size: 10.5px; color: var(--ns-muted); }
  .ns-check-item svg { width: 14px; height: 14px; flex: 0 0 auto; margin-top: 1px; }
  .ns-check-item.error svg { color: var(--ns-bad); }
  .ns-check-item.warn svg { color: var(--ns-warn); }
  .ns-check-item.ok svg { color: var(--ns-good); }
  .ns-check-item b { color: var(--ns-text); }

  /* ---------- Responsive ---------- */
  @media (max-width: 1180px) {
    .ns-main { grid-template-columns: 164px minmax(0, 1fr) 282px; }
    .ns-topbar { gap: 4px; }
    .ns-topbar .ns-label { display: none; }
    .ns-btn.with-label { padding: 0 7px; }
  }
  @media (max-width: 980px) {
    .ns-main { grid-template-columns: 150px minmax(0, 1fr) 262px; }
    .ns-brand-text span { display: none; }
    .ns-topbar .ns-sep.hide-md { display: none; }
  }
  @media (max-width: 820px) {
    .ns-main { grid-template-columns: minmax(0, 1fr); position: relative; }
    .ns-left, .ns-inspector {
      position: absolute; top: 0; bottom: 0; z-index: 24; width: min(290px, 84%); box-shadow: var(--ns-shadow);
      transition: transform .2s ease;
    }
    .ns-left { left: 0; transform: translateX(-104%); }
    .ns-inspector { right: 0; transform: translateX(104%); }
    .ns-app.mobile-left-open .ns-left { transform: none; }
    .ns-app.mobile-right-open .ns-inspector { transform: none; }
    .ns-mobile-only { display: inline-flex !important; }
    .ns-brand-text { display: none; }
    .ns-topbar { overflow-x: auto; scrollbar-width: none; }
    .ns-topbar::-webkit-scrollbar { display: none; }
    .ns-console { max-height: 190px; }
  }
  @media (max-width: 560px) {
    .ns-template-grid { grid-template-columns: 1fr; }
    .ns-modal-grid { grid-template-columns: 1fr; }
    .ns-modal-grid .span-2 { grid-column: auto; }
    .ns-field-grid { grid-template-columns: 1fr; }
    .ns-field-grid .span-2 { grid-column: auto; }
    .ns-onboard-steps { grid-template-columns: 1fr; }
    .ns-export-grid { grid-template-columns: 1fr; }
    .ns-save-form { max-width: none; width: 100%; margin-left: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ns-app *, .ns-app *::before, .ns-app *::after { animation-duration: .001ms !important; transition-duration: .001ms !important; }
  }
  `;

  /* ==========================================================================
     2. Small utilities
     ========================================================================== */
  const STORAGE_KEY = 'dsh.netlab.topology.v1';
  const AUTOSAVE_META_KEY = 'dsh.netlab.autosave.v1';
  const PROJECTS_KEY = 'dsh.netlab.projects.v1';
  const UI_KEY = 'dsh.netlab.ui.v1';
  const ONBOARD_KEY = 'dsh.netlab.onboarded.v1';
  const MAX_SAVED_PROJECTS = 8;
  const NODE_W = 152;
  const NODE_H = 104;
  const DEFAULT_VLAN = { id: 1, name: 'Default', color: '#64748b' };

  const esc = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const nowIso = () => new Date().toISOString();
  let idCounter = 0;
  const uid = (prefix) => `${prefix}_${Date.now().toString(36)}_${(++idCounter).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const truncate = (value, length = 19) => {
    const text = String(value == null ? '' : value);
    return text.length > length ? `${text.slice(0, Math.max(1, length - 1))}…` : text;
  };
  const padTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function relativeTime(value) {
    if (!value) return 'Saved earlier';
    const timestamp = new Date(value).getTime();
    if (!Number.isFinite(timestamp)) return 'Saved earlier';
    const diff = Math.max(0, Date.now() - timestamp);
    if (diff < 60 * 1000) return 'Just now';
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / 86400000)}d ago`;
    return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function projectSummary(state) {
    if (!state || typeof state !== 'object') return 'No topology data';
    const devices = Array.isArray(state.devices) ? state.devices.length : 0;
    const links = Array.isArray(state.links) ? state.links.length : 0;
    const subnets = Array.isArray(state.subnets) ? state.subnets.length : 0;
    return `${devices} device${devices === 1 ? '' : 's'} · ${links} link${links === 1 ? '' : 's'} · ${subnets} subnet${subnets === 1 ? '' : 's'}`;
  }

  /* ==========================================================================
     3. Icons (inline SVG, no assets)
     ========================================================================== */
  const ICON_PATHS = {
    pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    server: '<rect x="4" y="3" width="16" height="6" rx="1.5"/><rect x="4" y="10" width="16" height="6" rx="1.5"/><path d="M7.5 6h.01M7.5 13h.01M11 6h6M11 13h6"/><path d="M12 16v4M8 20h8"/>',
    router: '<rect x="3" y="8" width="18" height="10" rx="2"/><path d="M7 8V5m10 3V5M6.5 13h4l-1.4-1.4M17.5 13h-4l1.4 1.4"/><circle cx="12" cy="13" r="1"/>',
    switch: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 11h4l-1.2-1.2M18 14h-4l1.2 1.2"/><path d="M6 17v1m4-1v1m4-1v1m4-1v1"/>',
    l3switch: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 11h4m8 3h-4M7 17v1m4-1v1m5-1v1"/><path d="M14 9.5h4v3h-4z"/>',
    firewall: '<path d="M12 3l8 3v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3z"/><path d="M8 9h8M8 12h8M8 15h8M10 9v3m4 0v3m-2-3V9"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.5 4.5 0 0 0 7 18z"/><path d="M12 10v5m-2-2 2 2 2-2"/>',
    internet: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'
  };

  const UI_PATHS = {
    cursor: '<path d="M5 3l14 8-6 1.8L9.8 19 5 3z"/>',
    hand: '<path d="M8 11V6.5a1.5 1.5 0 0 1 3 0V11m0-1V5.5a1.5 1.5 0 0 1 3 0V11m0-.5V7a1.5 1.5 0 0 1 3 0v5m0-2a1.5 1.5 0 0 1 3 0v4.5c0 3.6-2.4 6.5-6 6.5h-1c-2 0-3.2-.9-4.4-2.4L5 15.5a1.6 1.6 0 0 1 2.4-2.1L8 14"/>',
    zone: '<rect x="3" y="4" width="18" height="16" rx="2" stroke-dasharray="3 3"/><path d="M8 9h8M8 13h5"/>',
    undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-1"/>',
    redo: '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h1"/>',
    ping: '<path d="M3 12h4l2.5-6 4 12L16 12h5"/>',
    port: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12h5M8 15h8"/>',
    trace: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a2 2 0 0 0 2-2V9a2 2 0 0 1 2-2h1" stroke-dasharray="2 2"/>',
    template: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>',
    vlan: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="currentColor"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>',
    magnet: '<path d="M5 4h4v9a3 3 0 0 0 6 0V4h4v9a7 7 0 0 1-14 0V4z"/><path d="M5 8h4m6 0h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    export: '<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v3h16v-3"/>',
    import: '<path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M4 17v3h16v-3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7v.5M12 17h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    zoomIn: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8 11h6M11 8v6"/>',
    zoomOut: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8 11h6"/>',
    fit: '<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/>',
    warning: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17.5h.01"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    power: '<path d="M12 2v9"/><path d="M6.5 5.5a8 8 0 1 0 11 0"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r=".8" fill="currentColor"/><circle cx="3.5" cy="12" r=".8" fill="currentColor"/><circle cx="3.5" cy="18" r=".8" fill="currentColor"/>',
    arrow: '<path d="M5 12h14M14 7l5 5-5 5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    save: '<path d="M5 3h12l2 2v16H5V3z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>'
  };

  function svgIcon(name, size = 16, extra = '') {
    const path = UI_PATHS[name] || UI_PATHS.help;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${path}</svg>`;
  }
  function deviceIcon(type, size = 24) {
    const path = ICON_PATHS[type] || ICON_PATHS.pc;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  /* ==========================================================================
     4. Device type metadata
     ========================================================================== */
  const TYPE_ORDER = ['pc', 'server', 'router', 'switch', 'l3switch', 'firewall', 'cloud'];
  const TYPES = {
    pc: {
      label: 'PC', kind: 'Endpoint', color: '#4f8cff', needsIp: true, routing: false,
      names: ['eth0'], desc: 'Workstation'
    },
    server: {
      label: 'Server', kind: 'Endpoint', color: '#8b5cf6', needsIp: true, routing: false,
      names: ['eth0', 'eth1'], desc: 'Hosts services'
    },
    router: {
      label: 'Router', kind: 'Layer 3', color: '#0ea5e9', needsIp: true, routing: true,
      names: ['G0/0', 'G0/1', 'G0/2', 'G0/3'], desc: 'Routes subnets'
    },
    switch: {
      label: 'L2 Switch', kind: 'Layer 2', color: '#14b8a6', needsIp: false, routing: false,
      names: ['Gi1/0/1', 'Gi1/0/2', 'Gi1/0/3', 'Gi1/0/4', 'Gi1/0/5', 'Gi1/0/6', 'Gi1/0/7', 'Gi1/0/8'], desc: 'VLAN access / trunk'
    },
    l3switch: {
      label: 'L3 Switch', kind: 'Layer 3', color: '#22c55e', needsIp: true, routing: true,
      names: ['Gi1/0/1', 'Gi1/0/2', 'Gi1/0/3', 'Gi1/0/4', 'Gi1/0/5', 'Gi1/0/6', 'Gi1/0/7', 'Gi1/0/8'], desc: 'Inter-VLAN routing'
    },
    firewall: {
      label: 'Firewall', kind: 'Security', color: '#f97316', needsIp: true, routing: true,
      names: ['port1', 'port2', 'port3', 'port4'], desc: 'Stateful ACL gateway'
    },
    cloud: {
      label: 'Internet', kind: 'External', color: '#38bdf8', needsIp: false, routing: false,
      names: ['wan'], desc: 'Cloud / WAN'
    }
  };

  const PALETTE_HINT = {
    pc: 'Endpoint', server: 'Services', router: 'Gateway', switch: 'VLANs',
    l3switch: 'Routing', firewall: 'Policy', cloud: 'WAN'
  };

  /* ==========================================================================
     5. IPv4 / CIDR engine (pure, defensive)
     ========================================================================== */
  const IP = {
    parse(value) {
      if (typeof value !== 'string') return null;
      const text = value.trim();
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(text)) return null;
      const parts = text.split('.').map(Number);
      if (parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return null;
      return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
    },
    str(n) {
      if (typeof n !== 'number' || !Number.isFinite(n)) return '';
      const u = n >>> 0;
      return `${(u >>> 24) & 255}.${(u >>> 16) & 255}.${(u >>> 8) & 255}.${u & 255}`;
    },
    prefixMask(prefix) {
      if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
      return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    },
    maskToPrefix(mask) {
      const n = IP.parse(mask);
      if (n == null) return null;
      const bits = n.toString(2).padStart(32, '0');
      if (/^1*0*$/.test(bits)) return (bits.match(/1/g) || []).length;
      return null;
    },
    parseCidr(value) {
      if (typeof value !== 'string') return null;
      const text = value.trim();
      const m = /^(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})$/.exec(text);
      if (!m) return null;
      const ip = IP.parse(m[1]);
      const prefix = Number(m[2]);
      if (ip == null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
      const mask = IP.prefixMask(prefix);
      const network = (ip & mask) >>> 0;
      const size = prefix === 0 ? 0x100000000 : Math.pow(2, 32 - prefix);
      const broadcast = (network + size - 1) >>> 0;
      return {
        input: text, ip, prefix, mask, network, broadcast,
        cidr: `${IP.str(network)}/${prefix}`,
        maskText: IP.str(mask),
        hostCount: prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, size - 2),
        firstHost: prefix >= 31 ? network : (network + 1) >>> 0,
        lastHost: prefix >= 31 ? broadcast : (broadcast - 1) >>> 0,
        usable: prefix >= 31 ? [IP.str(network), IP.str(broadcast)] : [IP.str((network + 1) >>> 0), IP.str((broadcast - 1) >>> 0)],
        normalized: network !== ip
      };
    },
    contains(cidr, ipValue) {
      const c = typeof cidr === 'string' ? IP.parseCidr(cidr) : cidr;
      if (!c) return false;
      const n = typeof ipValue === 'number' ? ipValue : IP.parse(ipValue);
      if (n == null) return false;
      return (n & c.mask) >>> 0 === c.network;
    },
    overlap(a, b) {
      const ca = typeof a === 'string' ? IP.parseCidr(a) : a;
      const cb = typeof b === 'string' ? IP.parseCidr(b) : b;
      if (!ca || !cb) return false;
      return ca.network <= cb.broadcast && cb.network <= ca.broadcast;
    },
    sameSubnet(a, b) {
      const pa = typeof a === 'number' ? a : IP.parse(a);
      const pb = typeof b === 'number' ? b : IP.parse(b);
      if (pa == null || pb == null) return false;
      return (pa & 0xffffff00) >>> 0 === (pb & 0xffffff00) >>> 0;
    },
    usableRange(cidr) {
      const c = typeof cidr === 'string' ? IP.parseCidr(cidr) : cidr;
      if (!c) return [];
      const range = [];
      if (c.prefix >= 31) {
        for (let n = c.network; n <= c.broadcast; n = (n + 1) >>> 0) range.push(IP.str(n));
      } else {
        for (let n = c.network + 1; n < c.broadcast; n = (n + 1) >>> 0) range.push(IP.str(n));
      }
      return range;
    },
    nextFree(cidr, used = new Set(), options = {}) {
      const c = typeof cidr === 'string' ? IP.parseCidr(cidr) : cidr;
      if (!c) return null;
      const reserveGateway = options.reserveGateway !== false;
      const startAtGateway = options.startAtGateway === true;
      const usedSet = used instanceof Set ? used : new Set(used || []);
      const hosts = IP.usableRange(c);
      if (!hosts.length) return null;
      let candidates = hosts;
      if (reserveGateway && c.prefix < 31) {
        const gw = IP.str((c.network + 1) >>> 0);
        if (!startAtGateway) candidates = hosts.filter((ip) => ip !== gw);
        else candidates = [gw, ...hosts.filter((ip) => ip !== gw)];
      }
      for (const ip of candidates) if (!usedSet.has(ip)) return ip;
      return null;
    }
  };

  /* ==========================================================================
     6. Data model helpers and templates
     ========================================================================== */
  function makePorts(type) {
    const def = TYPES[type] || TYPES.pc;
    return def.names.map((name, index) => ({
      id: `p${index + 1}`,
      name,
      mode: 'access',
      vlan: 1
    }));
  }

  function createDevice(type, x, y, existing = []) {
    const def = TYPES[type] || TYPES.pc;
    const sameType = existing.filter((d) => d.type === type).length;
    return {
      id: uid('dev'),
      type,
      name: `${def.label} ${sameType + 1}`,
      x: Math.round(x),
      y: Math.round(y),
      powered: true,
      ip: '',
      prefix: null,
      gateway: '',
      vlan: 1,
      subnetId: null,
      autoIp: false,
      ports: makePorts(type),
      openPorts: type === 'server' ? [80, 443, 22] : type === 'pc' ? [] : (def.routing ? [22, 443] : []),
      defaultDeny: type === 'firewall'
    };
  }

  function emptyState() {
    return {
      version: 1,
      devices: [],
      links: [],
      subnets: [],
      vlans: [{ ...DEFAULT_VLAN }],
      rules: []
    };
  }

  function makeLink(aDevice, aPort, bDevice, bPort) {
    return {
      id: uid('lnk'),
      a: { deviceId: aDevice.id, portId: aPort.id },
      b: { deviceId: bDevice.id, portId: bPort.id },
      up: true
    };
  }

  function buildTemplate(spec) {
    const state = emptyState();
    const keyToId = {};
    const subKeyToId = {};
    state.vlans = [DEFAULT_VLAN, ...(spec.vlans || [])].map((v) => ({ ...v }));
    (spec.subnets || []).forEach((s) => {
      const id = uid('sub');
      subKeyToId[s.key] = id;
      state.subnets.push({
        id, name: s.name, cidr: s.cidr, color: s.color,
        x: s.x, y: s.y, w: s.w, h: s.h
      });
    });
    (spec.devices || []).forEach((d) => {
      const dev = createDevice(d.type, d.x, d.y, state.devices);
      keyToId[d.key] = dev.id;
      dev.name = d.name;
      dev.ip = d.ip || '';
      dev.prefix = d.prefix == null ? null : d.prefix;
      dev.gateway = d.gateway || '';
      dev.vlan = d.vlan == null ? 1 : d.vlan;
      dev.defaultDeny = d.defaultDeny == null ? dev.defaultDeny : !!d.defaultDeny;
      if (d.subnet && subKeyToId[d.subnet]) dev.subnetId = subKeyToId[d.subnet];
      if (d.openPorts) dev.openPorts = d.openPorts.slice();
      if (Array.isArray(d.ports)) {
        d.ports.forEach((p) => {
          const port = dev.ports.find((candidate) => candidate.name === p.name) || dev.ports[p.index || 0];
          if (port) {
            if (p.mode) port.mode = p.mode;
            if (p.vlan != null) port.vlan = p.vlan;
          }
        });
      }
      state.devices.push(dev);
    });
    (spec.links || []).forEach(([aKey, aPortName, bKey, bPortName]) => {
      const a = state.devices.find((d) => d.id === keyToId[aKey]);
      const b = state.devices.find((d) => d.id === keyToId[bKey]);
      if (!a || !b) return;
      const ap = a.ports.find((p) => p.name === aPortName);
      const bp = b.ports.find((p) => p.name === bPortName);
      if (ap && bp) state.links.push(makeLink(a, ap, b, bp));
    });
    (spec.rules || []).forEach((r) => {
      const owner = state.devices.find((d) => d.id === keyToId[r.owner]);
      if (!owner) return;
      state.rules.push({
        id: uid('rule'),
        ownerId: owner.id,
        action: r.action || 'deny',
        src: r.src || 'any',
        dst: r.dst || 'any',
        protocol: r.protocol || 'any',
        port: r.port == null ? 'any' : String(r.port),
        enabled: r.enabled === undefined ? true : !!r.enabled,
        note: r.note || ''
      });
    });
    return state;
  }

  const TEMPLATE_SPECS = {
    home: {
      name: 'Home network',
      desc: 'ISP → router → switch → PC and media server on one flat LAN.',
      subnets: [{ key: 'lan', name: 'Home LAN', cidr: '192.168.1.0/24', color: '#3b82f6', x: 42, y: 54, w: 584, h: 392 }],
      vlans: [],
      devices: [
        { key: 'pc', type: 'pc', name: 'Living Room PC', x: 120, y: 122, ip: '192.168.1.10', prefix: 24, gateway: '192.168.1.1', vlan: 1, subnet: 'lan', openPorts: [] },
        { key: 'nas', type: 'server', name: 'Media Server', x: 120, y: 300, ip: '192.168.1.20', prefix: 24, gateway: '192.168.1.1', vlan: 1, subnet: 'lan', openPorts: [80, 443, 22] },
        { key: 'sw', type: 'switch', name: 'Home Switch', x: 334, y: 222, vlan: 1, subnet: 'lan', ports: [{ name: 'Gi1/0/1', mode: 'access', vlan: 1 }, { name: 'Gi1/0/2', mode: 'access', vlan: 1 }, { name: 'Gi1/0/8', mode: 'trunk', vlan: 1 }] },
        { key: 'rtr', type: 'router', name: 'Home Router', x: 514, y: 222, ip: '192.168.1.1', prefix: 24, gateway: '', vlan: 1, subnet: 'lan', ports: [{ name: 'G0/0', mode: 'access', vlan: 1 }, { name: 'G0/1', mode: 'trunk', vlan: 1 }] },
        { key: 'net', type: 'cloud', name: 'Internet', x: 720, y: 222, ip: '203.0.113.1', prefix: 24, vlan: 1, openPorts: [80, 443] }
      ],
      links: [
        ['pc', 'eth0', 'sw', 'Gi1/0/1'],
        ['nas', 'eth0', 'sw', 'Gi1/0/2'],
        ['sw', 'Gi1/0/8', 'rtr', 'G0/0'],
        ['rtr', 'G0/1', 'net', 'wan']
      ],
      rules: []
    },
    office: {
      name: 'Office · 2 VLANs',
      desc: 'An L3 switch routes Staff and Guest VLANs to a perimeter router.',
      subnets: [{ key: 'lan', name: 'Office LAN', cidr: '10.10.0.0/24', color: '#22c55e', x: 34, y: 40, w: 620, h: 452 }],
      vlans: [
        { id: 10, name: 'Staff', color: '#3b82f6' },
        { id: 20, name: 'Guests', color: '#f59e0b' }
      ],
      devices: [
        { key: 'pc1', type: 'pc', name: 'Staff PC', x: 98, y: 104, ip: '10.10.0.10', prefix: 24, gateway: '10.10.0.1', vlan: 10, subnet: 'lan', openPorts: [] },
        { key: 'pc2', type: 'pc', name: 'Reception PC', x: 98, y: 234, ip: '10.10.0.11', prefix: 24, gateway: '10.10.0.1', vlan: 10, subnet: 'lan', openPorts: [] },
        { key: 'pc3', type: 'pc', name: 'Guest Laptop', x: 98, y: 364, ip: '10.10.0.20', prefix: 24, gateway: '10.10.0.1', vlan: 20, subnet: 'lan', openPorts: [] },
        { key: 'l3', type: 'l3switch', name: 'Core L3 Switch', x: 356, y: 226, ip: '10.10.0.1', prefix: 24, gateway: '', vlan: 1, subnet: 'lan', ports: [{ name: 'Gi1/0/1', mode: 'access', vlan: 10 }, { name: 'Gi1/0/2', mode: 'access', vlan: 10 }, { name: 'Gi1/0/3', mode: 'access', vlan: 20 }, { name: 'Gi1/0/8', mode: 'trunk', vlan: 1 }] },
        { key: 'rtr', type: 'router', name: 'Perimeter Router', x: 602, y: 226, ip: '10.10.0.254', prefix: 24, gateway: '', vlan: 1, subnet: 'lan', ports: [{ name: 'G0/0', mode: 'trunk', vlan: 1 }, { name: 'G0/1', mode: 'access', vlan: 1 }] },
        { key: 'net', type: 'cloud', name: 'Internet', x: 804, y: 226, ip: '203.0.113.2', prefix: 24, vlan: 1, openPorts: [80, 443] }
      ],
      links: [
        ['pc1', 'eth0', 'l3', 'Gi1/0/1'],
        ['pc2', 'eth0', 'l3', 'Gi1/0/2'],
        ['pc3', 'eth0', 'l3', 'Gi1/0/3'],
        ['l3', 'Gi1/0/8', 'rtr', 'G0/0'],
        ['rtr', 'G0/1', 'net', 'wan']
      ],
      rules: []
    },
    dmz: {
      name: 'DMZ + Firewall',
      desc: 'Two isolated zones joined by a default-deny firewall with explicit allow rules.',
      subnets: [
        { key: 'lan', name: 'Trusted LAN', cidr: '192.168.10.0/24', color: '#3b82f6', x: 32, y: 42, w: 432, h: 274 },
        { key: 'dmz', name: 'DMZ', cidr: '172.16.10.0/24', color: '#f97316', x: 32, y: 356, w: 432, h: 244 }
      ],
      vlans: [
        { id: 10, name: 'Trusted', color: '#3b82f6' },
        { id: 50, name: 'DMZ', color: '#f97316' }
      ],
      devices: [
        { key: 'pc', type: 'pc', name: 'Design PC', x: 92, y: 120, ip: '192.168.10.10', prefix: 24, gateway: '192.168.10.1', vlan: 10, subnet: 'lan', openPorts: [] },
        { key: 'sw1', type: 'switch', name: 'LAN Switch', x: 272, y: 136, vlan: 10, subnet: 'lan', ports: [{ name: 'Gi1/0/1', mode: 'access', vlan: 10 }, { name: 'Gi1/0/8', mode: 'trunk', vlan: 1 }] },
        { key: 'web', type: 'server', name: 'Web Server', x: 92, y: 448, ip: '172.16.10.10', prefix: 24, gateway: '172.16.10.1', vlan: 50, subnet: 'dmz', openPorts: [80, 443, 22] },
        { key: 'sw2', type: 'switch', name: 'DMZ Switch', x: 272, y: 448, vlan: 50, subnet: 'dmz', ports: [{ name: 'Gi1/0/1', mode: 'access', vlan: 50 }, { name: 'Gi1/0/8', mode: 'trunk', vlan: 1 }] },
        { key: 'fw', type: 'firewall', name: 'Edge Firewall', x: 520, y: 272, ip: '192.168.10.1', prefix: 24, gateway: '', vlan: 1, defaultDeny: true, ports: [{ name: 'port1', mode: 'trunk', vlan: 1 }, { name: 'port2', mode: 'trunk', vlan: 1 }, { name: 'port3', mode: 'access', vlan: 1 }] },
        { key: 'net', type: 'cloud', name: 'Internet', x: 772, y: 198, ip: '203.0.113.3', prefix: 24, vlan: 1, openPorts: [80, 443] }
      ],
      links: [
        ['pc', 'eth0', 'sw1', 'Gi1/0/1'],
        ['web', 'eth0', 'sw2', 'Gi1/0/1'],
        ['sw1', 'Gi1/0/8', 'fw', 'port1'],
        ['sw2', 'Gi1/0/8', 'fw', 'port2'],
        ['fw', 'port3', 'net', 'wan']
      ],
      rules: [
        { owner: 'fw', action: 'allow', src: 'ip:192.168.10.0/24', dst: 'ip:172.16.10.0/24', protocol: 'tcp', port: 443, note: 'Admin HTTPS' },
        { owner: 'fw', action: 'allow', src: 'ip:192.168.10.0/24', dst: 'ip:172.16.10.0/24', protocol: 'tcp', port: 22, note: 'Admin SSH' },
        { owner: 'fw', action: 'deny', src: 'any', dst: 'ip:172.16.10.0/24', protocol: 'tcp', port: 22, note: 'Block outside SSH' },
        { owner: 'fw', action: 'allow', src: 'any', dst: 'any', protocol: 'icmp', port: 'any', note: 'Diagnostics' },
        { owner: 'fw', action: 'allow', src: 'ip:192.168.10.0/24', dst: 'any', protocol: 'any', port: 'any', note: 'Trusted LAN outbound' }
      ]
    }
  };

  function templateState(name) {
    if (name === 'empty') return emptyState();
    const spec = TEMPLATE_SPECS[name];
    return spec ? buildTemplate(spec) : emptyState();
  }

  /* ==========================================================================
     7. State normalisation (every imported value is treated as untrusted)
     ========================================================================== */
  function normalizeState(raw) {
    let input = raw;
    if (typeof input === 'string') {
      try { input = JSON.parse(input); } catch { return null; }
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;

    const state = emptyState();
    const deviceIds = new Set();

    const str = (v, fallback = '') => (typeof v === 'string' ? v : fallback);
    const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

    const vlans = Array.isArray(input.vlans) ? input.vlans : [];
    const seenVlans = new Set();
    vlans.slice(0, 100).forEach((v) => {
      if (!v || typeof v !== 'object') return;
      const id = Math.round(num(v.id, NaN));
      if (!Number.isInteger(id) || id < 1 || id > 4094 || seenVlans.has(id)) return;
      seenVlans.add(id);
      const vlan = {
        id,
        name: str(v.name, `VLAN ${id}`).slice(0, 48) || `VLAN ${id}`,
        color: /^#[0-9a-f]{6}$/i.test(str(v.color)) ? str(v.color) : '#64748b'
      };
      if (id === 1) state.vlans[0] = vlan;
      else state.vlans.push(vlan);
    });

    const subnetIds = new Set();
    const subnets = Array.isArray(input.subnets) ? input.subnets : [];
    subnets.slice(0, 300).forEach((s) => {
      if (!s || typeof s !== 'object') return;
      let id = str(s.id) || uid('sub');
      while (subnetIds.has(id)) id = uid('sub');
      subnetIds.add(id);
      state.subnets.push({
        id,
        name: str(s.name, 'Subnet').slice(0, 60) || 'Subnet',
        cidr: str(s.cidr, '192.168.1.0/24').slice(0, 40),
        color: /^#[0-9a-f]{6}$/i.test(str(s.color)) ? str(s.color) : '#3b82f6',
        x: num(s.x, 40), y: num(s.y, 40),
        w: clamp(num(s.w, 380), 160, 5000),
        h: clamp(num(s.h, 260), 120, 5000)
      });
    });

    const devices = Array.isArray(input.devices) ? input.devices : [];
    devices.slice(0, 600).forEach((d) => {
      if (!d || typeof d !== 'object' || !TYPES[d.type]) return;
      let id = str(d.id) || uid('dev');
      while (deviceIds.has(id)) id = uid('dev');
      deviceIds.add(id);
      const def = TYPES[d.type];
      const sourcePorts = Array.isArray(d.ports) ? d.ports : [];
      const ports = (sourcePorts.length ? sourcePorts : makePorts(d.type)).slice(0, 16).map((p, index) => {
        const fallback = makePorts(d.type)[index] || makePorts(d.type)[0];
        return {
          id: str(p && p.id, `p${index + 1}`) || `p${index + 1}`,
          name: str(p && p.name, fallback.name).slice(0, 24) || fallback.name,
          mode: p && p.mode === 'trunk' ? 'trunk' : 'access',
          vlan: clamp(Math.round(num(p && p.vlan, 1)), 1, 4094)
        };
      });
      const prefixRaw = d.prefix;
      const prefix = prefixRaw === null || prefixRaw === '' || prefixRaw === undefined
        ? null : clamp(Math.round(num(prefixRaw, NaN)), 0, 32);
      state.devices.push({
        id,
        type: d.type,
        name: str(d.name, def.label).slice(0, 64) || def.label,
        x: num(d.x, 80),
        y: num(d.y, 80),
        powered: d.powered !== false,
        ip: str(d.ip, '').trim().slice(0, 40),
        prefix: Number.isInteger(prefix) ? prefix : null,
        gateway: str(d.gateway, '').trim().slice(0, 40),
        vlan: clamp(Math.round(num(d.vlan, 1)), 1, 4094),
        subnetId: subnetIds.has(str(d.subnetId)) ? str(d.subnetId) : null,
        autoIp: !!d.autoIp,
        ports,
        openPorts: Array.isArray(d.openPorts)
          ? [...new Set(d.openPorts.map(Number).filter((p) => Number.isInteger(p) && p > 0 && p < 65536))].slice(0, 32)
          : (d.type === 'server' ? [80, 443, 22] : def.routing ? [22, 443] : []),
        defaultDeny: d.defaultDeny === undefined ? d.type === 'firewall' : !!d.defaultDeny
      });
    });

    const portKey = new Set();
    const links = Array.isArray(input.links) ? input.links : [];
    links.slice(0, 2000).forEach((l) => {
      if (!l || typeof l !== 'object') return;
      const a = l.a && typeof l.a === 'object' ? l.a : null;
      const b = l.b && typeof l.b === 'object' ? l.b : null;
      if (!a || !b) return;
      const ad = state.devices.find((d) => d.id === a.deviceId);
      const bd = state.devices.find((d) => d.id === b.deviceId);
      if (!ad || !bd || ad.id === bd.id) return;
      const ap = ad.ports.find((p) => p.id === a.portId);
      const bp = bd.ports.find((p) => p.id === b.portId);
      if (!ap || !bp) return;
      const ka = `${ad.id}:${ap.id}`;
      const kb = `${bd.id}:${bp.id}`;
      if (portKey.has(ka) || portKey.has(kb)) return;
      portKey.add(ka); portKey.add(kb);
      state.links.push({
        id: str(l.id) || uid('lnk'),
        a: { deviceId: ad.id, portId: ap.id },
        b: { deviceId: bd.id, portId: bp.id },
        up: l.up !== false
      });
    });

    const validOwner = new Set(state.devices.map((d) => d.id));
    const rules = Array.isArray(input.rules) ? input.rules : [];
    rules.slice(0, 1000).forEach((r) => {
      if (!r || typeof r !== 'object' || !validOwner.has(r.ownerId)) return;
      state.rules.push({
        id: str(r.id) || uid('rule'),
        ownerId: r.ownerId,
        action: r.action === 'allow' ? 'allow' : 'deny',
        src: str(r.src, 'any').slice(0, 120) || 'any',
        dst: str(r.dst, 'any').slice(0, 120) || 'any',
        protocol: ['any', 'tcp', 'udp', 'icmp'].includes(r.protocol) ? r.protocol : 'any',
        port: r.port == null || r.port === '' ? 'any' : String(r.port).slice(0, 16),
        enabled: r.enabled !== false,
        note: str(r.note, '').slice(0, 100)
      });
    });

    return state;
  }

  /* ==========================================================================
     8. Validation and friendly diagnostics
     ========================================================================== */
  function makeIssue(level, text, target, key) {
    return { level, text, target: target || null, key: key || text };
  }

  function collectIssues(state) {
    const issues = [];
    const cidrMap = new Map();
    state.subnets.forEach((s) => {
      const parsed = IP.parseCidr(s.cidr);
      if (!parsed) {
        issues.push(makeIssue('error', `“${s.name}” has an invalid CIDR (${s.cidr || 'empty'}).`, { kind: 'subnet', id: s.id }, `cidr-${s.id}`));
      } else {
        cidrMap.set(s.id, parsed);
        if (parsed.normalized) {
          issues.push(makeIssue('warn', `“${s.name}” will be normalised to ${parsed.cidr}.`, { kind: 'subnet', id: s.id }, `norm-${s.id}`));
        }
      }
    });
    const subs = state.subnets.filter((s) => cidrMap.has(s.id));
    for (let i = 0; i < subs.length; i += 1) {
      for (let j = i + 1; j < subs.length; j += 1) {
        if (IP.overlap(cidrMap.get(subs[i].id), cidrMap.get(subs[j].id))) {
          issues.push(makeIssue('error', `Subnets “${subs[i].name}” and “${subs[j].name}” overlap.`, { kind: 'subnet', id: subs[i].id }, `overlap-${subs[i].id}-${subs[j].id}`));
          issues.push(makeIssue('error', `Subnets “${subs[i].name}” and “${subs[j].name}” overlap.`, { kind: 'subnet', id: subs[j].id }, `overlap2-${subs[i].id}-${subs[j].id}`));
        }
      }
    }

    const ipGroups = new Map();
    state.devices.forEach((d) => {
      if (!d.ip) {
        if (TYPES[d.type].needsIp) {
          issues.push(makeIssue('warn', `“${d.name}” has no IP address.`, { kind: 'device', id: d.id }, `noip-${d.id}`));
        }
        return;
      }
      if (IP.parse(d.ip) == null) {
        issues.push(makeIssue('error', `“${d.name}” has an invalid IP address (${d.ip}).`, { kind: 'device', id: d.id }, `ip-${d.id}`));
      } else {
        if (!ipGroups.has(d.ip)) ipGroups.set(d.ip, []);
        ipGroups.get(d.ip).push(d);
      }
      if (d.prefix != null && (!Number.isInteger(d.prefix) || d.prefix < 0 || d.prefix > 32)) {
        issues.push(makeIssue('error', `“${d.name}” has an invalid prefix length.`, { kind: 'device', id: d.id }, `prefix-${d.id}`));
      }
      if (d.gateway && IP.parse(d.gateway) == null) {
        issues.push(makeIssue('error', `“${d.name}” has an invalid gateway (${d.gateway}).`, { kind: 'device', id: d.id }, `gw-${d.id}`));
      }
      const zone = d.subnetId ? state.subnets.find((s) => s.id === d.subnetId) : null;
      if (zone) {
        const c = cidrMap.get(zone.id);
        if (c && IP.parse(d.ip) != null && !IP.contains(c, d.ip)) {
          issues.push(makeIssue('warn', `“${d.name}” is outside ${zone.name} (${zone.cidr}).`, { kind: 'device', id: d.id }, `outside-${d.id}`));
        }
        if (c && d.gateway && IP.parse(d.gateway) != null && !IP.contains(c, d.gateway)) {
          issues.push(makeIssue('warn', `Gateway ${d.gateway} is outside ${zone.name}.`, { kind: 'device', id: d.id }, `gwout-${d.id}`));
        }
      }
    });
    ipGroups.forEach((devices, ip) => {
      if (devices.length < 2) return;
      devices.forEach((d) => {
        issues.push(makeIssue('error', `Duplicate IP ${ip} on “${d.name}”.`, { kind: 'device', id: d.id }, `dup-${ip}-${d.id}`));
      });
    });

    const vlanIds = new Set(state.vlans.map((v) => v.id));
    state.devices.forEach((d) => {
      if (!vlanIds.has(d.vlan)) {
        issues.push(makeIssue('warn', `“${d.name}” uses undefined VLAN ${d.vlan}.`, { kind: 'device', id: d.id }, `vlan-${d.id}`));
      }
      d.ports.forEach((p) => {
        if (!vlanIds.has(p.vlan)) {
          issues.push(makeIssue('warn', `${d.name} ${p.name} uses undefined VLAN ${p.vlan}.`, { kind: 'device', id: d.id }, `pvlan-${d.id}-${p.id}`));
        }
      });
    });

    const usedPorts = new Map();
    state.links.forEach((l) => {
      const ad = state.devices.find((d) => d.id === l.a.deviceId);
      const bd = state.devices.find((d) => d.id === l.b.deviceId);
      if (!ad || !bd) {
        issues.push(makeIssue('error', 'A link points to a missing device.', { kind: 'link', id: l.id }, `linkmissing-${l.id}`));
        return;
      }
      const ap = ad.ports.find((p) => p.id === l.a.portId);
      const bp = bd.ports.find((p) => p.id === l.b.portId);
      if (!ap || !bp) {
        issues.push(makeIssue('error', 'A link points to a missing port.', { kind: 'link', id: l.id }, `portmissing-${l.id}`));
        return;
      }
      [ad.id + ':' + ap.id, bd.id + ':' + bp.id].forEach((key) => {
        if (usedPorts.has(key)) {
          issues.push(makeIssue('error', `Port ${ap.name} is used by more than one link.`, { kind: 'link', id: l.id }, `portdup-${key}-${l.id}`));
        }
        usedPorts.set(key, l.id);
      });
    });

    state.rules.forEach((r, index) => {
      if (!state.devices.some((d) => d.id === r.ownerId)) {
        issues.push(makeIssue('warn', `ACL rule #${index + 1} has no owner device.`, null, `ruleowner-${r.id}`));
      }
      const ruleTarget = { kind: 'device', id: r.ownerId };
      if (r.port !== 'any' && (!/^\d+$/.test(String(r.port)) || Number(r.port) < 1 || Number(r.port) > 65535)) {
        issues.push(makeIssue('warn', `ACL rule #${index + 1} has an invalid port (${r.port}).`, ruleTarget, `ruleport-${r.id}`));
      }
      for (const selector of [r.src, r.dst]) {
        if (selector.startsWith('ip:')) {
          if (!IP.parseCidr(selector.slice(3))) {
            issues.push(makeIssue('warn', `ACL rule #${index + 1} has an invalid CIDR (${selector.slice(3)}).`, ruleTarget, `rulesel-${r.id}`));
          }
        } else if (selector.startsWith('subnet:')) {
          if (!state.subnets.some((s) => s.id === selector.slice(7))) {
            issues.push(makeIssue('warn', `ACL rule #${index + 1} points to a deleted subnet.`, ruleTarget, `rulesub-${r.id}`));
          }
        } else if (selector.startsWith('vlan:')) {
          if (!vlanIds.has(Number(selector.slice(5)))) {
            issues.push(makeIssue('warn', `ACL rule #${index + 1} points to a deleted VLAN.`, ruleTarget, `rulevlan-${r.id}`));
          }
        }
      }
    });

    return issues;
  }

  function issuesFor(issues, kind, id) {
    return issues.filter((issue) => issue.target && issue.target.kind === kind && issue.target.id === id);
  }

  function selectorLabel(state, selector) {
    if (!selector || selector === 'any') return 'Any';
    if (selector.startsWith('subnet:')) {
      const s = state.subnets.find((x) => x.id === selector.slice(7));
      return s ? `${s.name} (${s.cidr})` : 'Deleted subnet';
    }
    if (selector.startsWith('vlan:')) {
      const id = Number(selector.slice(5));
      const v = state.vlans.find((x) => x.id === id);
      return v ? `VLAN ${v.id} · ${v.name}` : `VLAN ${id}`;
    }
    if (selector.startsWith('device:')) {
      const d = state.devices.find((x) => x.id === selector.slice(7));
      return d ? d.name : 'Deleted device';
    }
    if (selector.startsWith('ip:')) return selector.slice(3);
    return selector;
  }

  function ruleSummary(state, rule) {
    const proto = rule.protocol === 'any' ? 'Any' : rule.protocol.toUpperCase();
    const port = rule.port === 'any' || rule.protocol === 'icmp' ? '' : `:${rule.port}`;
    return `${selectorLabel(state, rule.src)} → ${selectorLabel(state, rule.dst)} · ${proto}${port}`;
  }

  /* ==========================================================================
     9. Simulation engine
     ========================================================================== */
  const ROUTING_TYPES = new Set(['router', 'l3switch', 'firewall']);

  function findDevice(state, id) {
    return state.devices.find((d) => d.id === id) || null;
  }

  function findDeviceByIp(state, ip) {
    return state.devices.find((d) => d.ip === ip) || null;
  }

  function findPath(state, startId, endId) {
    if (!startId || !endId) return null;
    if (startId === endId) return [startId];
    const devices = new Map(state.devices.map((d) => [d.id, d]));
    if (!devices.get(startId) || !devices.get(endId)) return null;
    const adjacency = new Map();
    state.devices.forEach((d) => adjacency.set(d.id, []));
    state.links.forEach((link) => {
      if (!link.up) return;
      const a = devices.get(link.a.deviceId);
      const b = devices.get(link.b.deviceId);
      if (!a || !b || !a.powered || !b.powered) return;
      adjacency.get(a.id).push(b.id);
      adjacency.get(b.id).push(a.id);
    });
    const prev = new Map();
    const seen = new Set([startId]);
    const queue = [startId];
    while (queue.length) {
      const current = queue.shift();
      if (current === endId) {
        const path = [endId];
        let cursor = endId;
        while (prev.has(cursor)) {
          cursor = prev.get(cursor);
          path.unshift(cursor);
        }
        return path;
      }
      for (const next of adjacency.get(current) || []) {
        if (seen.has(next)) continue;
        seen.add(next);
        prev.set(next, current);
        queue.push(next);
      }
    }
    return null;
  }

  function portForDeviceOnLink(state, deviceId, linkId) {
    const link = state.links.find((l) => l.id === linkId);
    if (!link) return null;
    const side = link.a.deviceId === deviceId ? link.a : link.b.deviceId === deviceId ? link.b : null;
    if (!side) return null;
    const device = findDevice(state, deviceId);
    return device ? device.ports.find((p) => p.id === side.portId) || null : null;
  }

  function linkBetween(state, aId, bId) {
    return state.links.find((l) =>
      (l.a.deviceId === aId && l.b.deviceId === bId) ||
      (l.a.deviceId === bId && l.b.deviceId === aId)
    ) || null;
  }

  function checkVlanSegment(state, path, vlan, exempt) {
    const exemptSet = new Set(exempt || []);
    for (let i = 0; i < path.length - 1; i += 1) {
      const aId = path[i];
      const bId = path[i + 1];
      const link = linkBetween(state, aId, bId);
      if (!link) continue;
      for (const deviceId of [aId, bId]) {
        if (exemptSet.has(deviceId)) continue;
        const device = findDevice(state, deviceId);
        if (!device) continue;
        const port = portForDeviceOnLink(state, deviceId, link.id);
        if (!port) continue;
        if (port.mode === 'access' && port.vlan !== vlan) {
          return {
            ok: false,
            reason: `${device.name} ${port.name} is access VLAN ${port.vlan}, but the frame is tagged VLAN ${vlan}.`,
            deviceId
          };
        }
      }
    }
    return { ok: true };
  }

  function selectorMatches(state, selector, packet, direction) {
    if (!selector || selector === 'any') return true;
    const ip = direction === 'src' ? packet.srcIp : packet.dstIp;
    const vlan = direction === 'src' ? packet.srcVlan : packet.dstVlan;
    const deviceId = direction === 'src' ? packet.srcId : packet.dstId;
    if (selector === 'any') return true;
    if (selector.startsWith('subnet:')) {
      const subnet = state.subnets.find((s) => s.id === selector.slice(7));
      return !!(subnet && IP.contains(subnet.cidr, ip));
    }
    if (selector.startsWith('vlan:')) return Number(selector.slice(5)) === vlan;
    if (selector.startsWith('device:')) return selector.slice(7) === deviceId;
    if (selector.startsWith('ip:')) return IP.contains(selector.slice(3), ip);
    return false;
  }

  function ruleMatches(state, rule, packet, direction) {
    if (!rule.enabled) return false;
    if (rule.protocol !== 'any' && rule.protocol !== packet.protocol) return false;
    if ((packet.protocol === 'tcp' || packet.protocol === 'udp') && rule.port !== 'any') {
      if (Number(rule.port) !== Number(packet.port)) return false;
    }
    return selectorMatches(state, direction === 'src' ? rule.src : rule.dst, packet, direction);
  }

  function evaluateAcl(state, owner, packet) {
    const rules = state.rules.filter((r) => r.ownerId === owner.id);
    for (let i = 0; i < rules.length; i += 1) {
      const rule = rules[i];
      if (!ruleMatches(state, rule, packet, 'src') || !ruleMatches(state, rule, packet, 'dst')) continue;
      if (rule.action === 'deny') {
        return {
          ok: false,
          reason: `Blocked by ${owner.name} rule #${i + 1} — ${ruleSummary(state, rule)}.`,
          deviceId: owner.id,
          ruleIndex: i + 1
        };
      }
      return { ok: true, matched: i + 1 };
    }
    if (owner.defaultDeny) {
      return {
        ok: false,
        reason: `${owner.name} default-deny policy blocked the traffic (no matching rule).`,
        deviceId: owner.id
      };
    }
    return { ok: true, implicit: true };
  }

  function splitAtRouters(path, state, srcId, dstId) {
    const routers = path.filter((id) => {
      const d = findDevice(state, id);
      return d && ROUTING_TYPES.has(d.type) && id !== srcId && id !== dstId;
    });
    if (!routers.length) return [{ path, routed: false }];
    const segments = [];
    let current = [path[0]];
    for (let i = 1; i < path.length; i += 1) {
      current.push(path[i]);
      const device = findDevice(state, path[i]);
      if (device && ROUTING_TYPES.has(device.type) && path[i] !== dstId && path[i] !== srcId) {
        segments.push({ path: current.slice(), routed: true });
        current = [path[i]];
      }
    }
    if (current.length > 1) segments.push({ path: current, routed: true });
    return segments;
  }

  function simulate(state, srcId, dstId, options = {}) {
    const protocol = options.protocol === 'tcp' ? 'tcp' : 'icmp';
    const port = Number(options.port) || null;
    const src = findDevice(state, srcId);
    const dst = findDevice(state, dstId);
    const buildHops = (ids) => (ids || []).map((id, index, list) => {
      const device = findDevice(state, id);
      if (!device) return null;
      return {
        id, name: device.name, type: device.type,
        ip: device.ip || '—',
        role: index === 0 ? 'source' : index === list.length - 1 ? 'destination' :
          ROUTING_TYPES.has(device.type) ? 'route' : device.type === 'switch' ? 'switch' : 'hop'
      };
    }).filter(Boolean);
    const fail = (reason, extra = {}) => {
      const failPath = extra.path || [srcId].filter(Boolean);
      return {
        ok: false, reason, protocol, port, srcId, dstId,
        path: failPath,
        hops: buildHops(failPath),
        checkedRules: extra.checkedRules || 0, ...extra
      };
    };
    if (!src || !dst) return fail('Select a valid source and destination device.');
    if (src.id === dst.id) return fail('Choose two different devices.');
    if (!src.powered) return fail(`${src.name} is powered off.`);
    if (!dst.powered) return fail(`${dst.name} is powered off.`);
    const srcIp = IP.parse(src.ip);
    const dstIp = IP.parse(dst.ip);
    if (srcIp == null) return fail(`${src.name} has no valid IP address configured.`);
    if (dstIp == null) return fail(`${dst.name} has no valid IP address configured.`);
    if (protocol === 'tcp' && (!Number.isInteger(port) || port < 1 || port > 65535)) {
      return fail('Enter a TCP port between 1 and 65535.');
    }

    const srcVlan = src.vlan || 1;
    const dstVlan = dst.vlan || 1;
    const srcZone = src.subnetId ? state.subnets.find((s) => s.id === src.subnetId) : null;
    const dstZone = dst.subnetId ? state.subnets.find((s) => s.id === dst.subnetId) : null;
    const srcMask = src.prefix == null ? null : IP.prefixMask(src.prefix);
    const dstMask = dst.prefix == null ? null : IP.prefixMask(dst.prefix);
    const sameByIp = srcMask != null && dstMask != null &&
      ((srcIp & srcMask) >>> 0) === ((dstIp & dstMask) >>> 0);
    const sameByZone = srcZone && dstZone && srcZone.id === dstZone.id;
    // When both endpoints have an address + prefix, the address is authoritative.
    // Zones are an editing convenience for auto-assignment, not a routing override.
    const sameSubnet = (srcMask != null && dstMask != null) ? sameByIp : sameByZone;
    const packet = {
      protocol, port, srcIp: src.ip, dstIp: dst.ip,
      srcVlan, dstVlan, srcId: src.id, dstId: dst.id
    };

    let path = null;
    let gateway = null;
    if (!sameSubnet) {
      if (!src.gateway) {
        return fail(`${src.name} has no default gateway configured, so it cannot reach another subnet.`);
      }
      if (IP.parse(src.gateway) == null) {
        return fail(`${src.name} has an invalid gateway (${src.gateway}).`);
      }
      gateway = findDeviceByIp(state, src.gateway);
      if (!gateway) {
        return fail(`Gateway ${src.gateway} does not match the IP of any router, L3 switch, or firewall.`);
      }
      if (!gateway.routing && !ROUTING_TYPES.has(gateway.type)) {
        return fail(`${gateway.name} is not a routing device.`);
      }
      if (!gateway.powered) return fail(`Gateway ${gateway.name} is powered off.`);
      const first = findPath(state, src.id, gateway.id);
      if (!first) {
        return fail(`${src.name} cannot reach its gateway ${gateway.name} — a link is down or a device is off.`);
      }
      const second = findPath(state, gateway.id, dst.id);
      if (!second) {
        return fail(`${gateway.name} has no path to ${dst.name} — check the link to the destination subnet.`);
      }
      path = first.concat(second.slice(1));
    } else {
      path = findPath(state, src.id, dst.id);
      if (!path) {
        return fail(`No physical path between ${src.name} and ${dst.name}. A link is down or a device is off.`);
      }
    }

    // A packet cannot traverse a powered-off device or a downed link.
    for (let i = 0; i < path.length; i += 1) {
      const device = findDevice(state, path[i]);
      if (!device || !device.powered) return fail(`${device ? device.name : 'A device'} on the path is powered off.`, { path: path.slice(0, i + 1) });
      if (i < path.length - 1) {
        const link = linkBetween(state, path[i], path[i + 1]);
        if (!link || !link.up) {
          return fail(`A link between ${device.name} and ${findDevice(state, path[i + 1])?.name || 'the next hop'} is down.`, { path: path.slice(0, i + 1) });
        }
      }
    }

    const routingHops = path.filter((id) => {
      const d = findDevice(state, id);
      return d && ROUTING_TYPES.has(d.type) && id !== src.id && id !== dst.id;
    });

    if (sameSubnet && srcVlan !== dstVlan && routingHops.length === 0) {
      return fail(`VLAN ${srcVlan} and VLAN ${dstVlan} are isolated. An L2 path cannot cross VLANs without a router or L3 switch.`, { path });
    }

    // Split the physical path at routed hops, then validate VLAN membership on
    // each segment. This also models inter-VLAN routing correctly.
    const segments = routingHops.length
      ? splitAtRouters(path, state, src.id, dst.id)
      : [{ path, routed: false }];

    for (let i = 0; i < segments.length; i += 1) {
      const segment = segments[i];
      const vlan = i === 0 ? srcVlan : dstVlan;
      const exempt = [];
      if (segment.path[0] === src.id) exempt.push(src.id);
      if (segment.path[segment.path.length - 1] === dst.id) exempt.push(dst.id);
      const vlanCheck = checkVlanSegment(state, segment.path, vlan, exempt);
      if (!vlanCheck.ok) {
        return fail(vlanCheck.reason, { path: segment.path, checkedRules: 0 });
      }
    }

    // Top-down ACL evaluation at every routed hop.
    let checkedRules = 0;
    for (const hopId of routingHops) {
      const owner = findDevice(state, hopId);
      if (!owner) continue;
      checkedRules += state.rules.filter((r) => r.ownerId === owner.id).length;
      const acl = evaluateAcl(state, owner, packet);
      if (!acl.ok) return fail(acl.reason, { path: path.slice(0, path.indexOf(hopId) + 1), checkedRules, ruleIndex: acl.ruleIndex });
    }

    if (protocol === 'tcp') {
      const open = Array.isArray(dst.openPorts) ? dst.openPorts : [];
      if (!open.includes(port)) {
        return fail(`Connection refused — TCP ${port} is not open on ${dst.name}.`, { path, checkedRules, refused: true });
      }
    }

    const hops = buildHops(path);
    const rtt = 1 + path.length * 1.7 + Number(port || 0) % 7;
    return {
      ok: true,
      reason: protocol === 'tcp'
        ? `TCP ${port} accepted by ${dst.name}.`
        : `Reply from ${dst.ip}: time=${rtt.toFixed(1)} ms`,
      protocol, port, srcId, dstId, srcIp: src.ip, dstIp: dst.ip,
      path, hops, checkedRules,
      rtt: Number(rtt.toFixed(1)),
      segments: segments.length,
      vlans: [...new Set([srcVlan, dstVlan])]
    };
  }

  /* ==========================================================================
     10. Geometry helpers
     ========================================================================== */
  function portOffset(device, portId) {
    const index = Math.max(0, device.ports.findIndex((p) => p.id === portId));
    const count = device.ports.length;
    if (count <= 1) return { x: NODE_W, y: NODE_H / 2, side: 'right' };
    if (count === 2) return index === 0
      ? { x: 0, y: NODE_H / 2, side: 'left' }
      : { x: NODE_W, y: NODE_H / 2, side: 'right' };
    if (count <= 4) {
      const left = index < 2;
      const row = index % 2;
      return { x: left ? 0 : NODE_W, y: left ? (row === 0 ? 34 : 70) : (row === 0 ? 34 : 70), side: left ? 'left' : 'right' };
    }
    const left = index < 4;
    const row = index % 4;
    return { x: left ? 0 : NODE_W, y: [21, 43, 65, 84][row] || 52, side: left ? 'left' : 'right' };
  }

  function portWorldPosition(device, portId) {
    const off = portOffset(device, portId);
    return { x: device.x + off.x, y: device.y + off.y, side: off.side };
  }

  function linkGeometry(a, ap, b, bp) {
    const p1 = portWorldPosition(a, ap.id);
    const p2 = portWorldPosition(b, bp.id);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const bend = Math.min(24, len * 0.14);
    const mx = (p1.x + p2.x) / 2 - (dy / len) * bend;
    const my = (p1.y + p2.y) / 2 + (dx / len) * bend;
    const pointAt = (t) => ({
      x: (1 - t) * (1 - t) * p1.x + 2 * (1 - t) * t * mx + t * t * p2.x,
      y: (1 - t) * (1 - t) * p1.y + 2 * (1 - t) * t * my + t * t * p2.y
    });
    return {
      x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, mx, my,
      d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
      labelA: pointAt(0.24),
      labelB: pointAt(0.76),
      labelMid: pointAt(0.5)
    };
  }

  /* ==========================================================================
     11. Application controller
     ========================================================================== */
  class NetLabApp {
    constructor(host) {
      this.host = host;
      this.root = null;
      this.state = emptyState();
      this.view = { x: 64, y: 48, zoom: 1 };
      this.tool = 'select';
      this.snap = true;
      this.showGrid = true;
      this.overlay = 'none';
      this.theme = 'light';
      this.selection = new Set();
      this.testMode = 'ping';
      this.testPort = 443;
      this.consoleCollapsed = false;
      this.issues = [];
      this.logs = [];
      this.lastResult = null;
      this.pingSource = null;
      this.simPath = [];
      this.history = [];
      this.historyIndex = -1;
      this.modal = null;
      this.gesture = null;
      this.spaceDown = false;
      this.saveTimer = null;
      this.animation = null;
      this.toastTimer = null;
      this.destroyed = false;
      this._mountedAt = Date.now();
      this._loadPreferences();
      this._loadState();
      this._build();
      this._bind();
      this.render();
      requestAnimationFrame(() => {
        this.fitView(false);
        this._maybeOnboard();
      });
    }

    /* ---------- persistence ---------- */
    _loadPreferences() {
      try {
        const raw = localStorage.getItem(UI_KEY);
        if (raw) {
          const ui = JSON.parse(raw);
          if (ui.theme === 'light' || ui.theme === 'dark') this.theme = ui.theme;
          if (ui.overlay === 'vlan' || ui.overlay === 'subnet' || ui.overlay === 'none') this.overlay = ui.overlay;
          if (typeof ui.snap === 'boolean') this.snap = ui.snap;
          if (typeof ui.consoleCollapsed === 'boolean') this.consoleCollapsed = ui.consoleCollapsed;
          if (['ping', 'port', 'trace'].includes(ui.testMode)) this.testMode = ui.testMode;
          if (Number.isInteger(ui.testPort) && ui.testPort > 0 && ui.testPort < 65536) this.testPort = ui.testPort;
        } else if (this._hostPrefersDark()) {
          this.theme = 'dark';
        }
      } catch {
        if (this._hostPrefersDark()) this.theme = 'dark';
      }
    }

    _hostPrefersDark() {
      // Inside the Harness, inherit the surrounding surface when possible; a
      // standalone page falls back to the operating-system preference.
      try {
        let node = this.host;
        for (let i = 0; node && i < 5; i += 1, node = node.parentElement) {
          const raw = getComputedStyle(node).backgroundColor || '';
          const m = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\)/.exec(raw);
          if (m) {
            const alpha = m[4] == null ? 1 : Number(m[4]);
            if (alpha > 0.05) {
              const luminance = (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255;
              return luminance < 0.42;
            }
          }
        }
      } catch { /* fall through */ }
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    _savePreferences() {
      try {
        localStorage.setItem(UI_KEY, JSON.stringify({
          theme: this.theme, overlay: this.overlay, snap: this.snap,
          consoleCollapsed: this.consoleCollapsed, testMode: this.testMode, testPort: this.testPort
        }));
      } catch { /* storage can be unavailable in private windows */ }
    }

    _loadState() {
      let loaded = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) loaded = normalizeState(raw);
      } catch { loaded = null; }
      this.state = loaded || templateState('home');
      this._resetHistory('Loaded topology');
    }

    _resetHistory(label) {
      this.history = [{ state: clone(this.state), label: label || 'Initial state' }];
      this.historyIndex = 0;
    }

    _writeAutoSave() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        localStorage.setItem(AUTOSAVE_META_KEY, JSON.stringify({ savedAt: nowIso() }));
      } catch { /* quota / disabled storage */ }
    }

    _scheduleSave() {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => this._writeAutoSave(), 300);
    }

    _saveNow() {
      this._writeAutoSave();
    }

    _readProjects() {
      try {
        const raw = localStorage.getItem(PROJECTS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed
          .filter((project) => project && typeof project === 'object' && project.id && project.name && project.state)
          .map((project) => ({
            id: String(project.id),
            name: String(project.name).slice(0, 64),
            savedAt: typeof project.savedAt === 'string' ? project.savedAt : null,
            state: project.state
          }))
          .sort((a, b) => (new Date(b.savedAt || 0).getTime() || 0) - (new Date(a.savedAt || 0).getTime() || 0))
          .slice(0, MAX_SAVED_PROJECTS);
      } catch {
        return [];
      }
    }

    _writeProjects(projects) {
      try {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects.slice(0, MAX_SAVED_PROJECTS)));
        return true;
      } catch {
        return false;
      }
    }

    _getAutoSaveEntry() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const state = normalizeState(raw);
        if (!state || (!state.devices.length && !state.subnets.length)) return null;
        let savedAt = null;
        try {
          const meta = JSON.parse(localStorage.getItem(AUTOSAVE_META_KEY) || '{}');
          if (typeof meta.savedAt === 'string') savedAt = meta.savedAt;
        } catch { /* older layouts have no timestamp */ }
        return { id: 'autosave', name: 'Auto-saved draft', savedAt, state, auto: true };
      } catch {
        return null;
      }
    }

    saveLocalProject(name) {
      if (!this.state.devices.length && !this.state.subnets.length) {
        this.toast('Add at least one device or subnet before saving.', 'warning');
        return false;
      }
      const fallback = `Topology · ${new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
      const cleanName = String(name || '').trim().slice(0, 64) || fallback;
      const snapshot = normalizeState(clone(this.state));
      if (!snapshot) {
        this.toast('The current topology could not be saved.', 'error');
        return false;
      }
      const projects = this._readProjects();
      const existingIndex = projects.findIndex((project) => project.name.toLowerCase() === cleanName.toLowerCase());
      const entry = {
        id: existingIndex >= 0 ? projects[existingIndex].id : uid('project'),
        name: cleanName,
        savedAt: nowIso(),
        state: snapshot
      };
      if (existingIndex >= 0) projects.splice(existingIndex, 1);
      projects.unshift(entry);
      if (!this._writeProjects(projects)) {
        this.toast('Could not save locally — browser storage may be full.', 'error');
        return false;
      }
      this._saveNow();
      this.renderModal();
      requestAnimationFrame(() => {
        const input = this.modalRoot && this.modalRoot.querySelector('input[name="name"]');
        if (input) input.focus();
      });
      this.toast(existingIndex >= 0 ? `Updated “${cleanName}” locally.` : `Saved “${cleanName}” locally.`);
      return true;
    }

    loadLocalProject(id) {
      const project = this._readProjects().find((entry) => entry.id === id);
      if (!project) {
        this.toast('That saved project could not be found.', 'error');
        return false;
      }
      return this.setStateData(project.state, `Loaded “${project.name}”.`);
    }

    restoreAutosave() {
      const entry = this._getAutoSaveEntry();
      if (!entry) {
        this.toast('No auto-saved draft was found in this browser.', 'warning');
        return false;
      }
      return this.setStateData(entry.state, 'Auto-saved draft restored.');
    }

    deleteLocalProject(id) {
      const project = this._readProjects().find((entry) => entry.id === id);
      if (!project) return;
      this.requestConfirm('Delete saved project?', `“${project.name}” will be removed from this browser. This does not affect the currently open topology.`, () => {
        const remaining = this._readProjects().filter((entry) => entry.id !== id);
        if (!this._writeProjects(remaining)) {
          this.toast('Could not update saved projects in this browser.', 'error');
          return;
        }
        this.openModal('export');
        this.toast(`Deleted “${project.name}”.`);
      });
    }

    /* ---------- app shell ---------- */
    _build() {
      this.host.innerHTML = `
        <div class="ns-app" data-theme="${this.theme}" aria-label="NetLab network simulator">
          <header class="ns-topbar" aria-label="Main toolbar">
            <div class="ns-brand">
              <span class="ns-brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/>
                  <path d="M7.2 6h9.6M6 8l5 8M18 8l-5 8"/>
                </svg>
              </span>
              <span class="ns-brand-text"><strong>NetLab</strong><span>Topology Studio</span></span>
            </div>

            <div class="ns-topgroup" role="group" aria-label="Canvas tools">
              <button class="ns-btn icon-only" data-act="tool" data-tool="select" aria-label="Select and move" title="Select / move (V)">${svgIcon('cursor')}</button>
              <button class="ns-btn icon-only" data-act="tool" data-tool="pan" aria-label="Pan canvas" title="Pan canvas (H or hold Space)">${svgIcon('hand')}</button>
              <button class="ns-btn icon-only" data-act="tool" data-tool="zone" aria-label="Draw subnet zone" title="Draw subnet zone (Z)">${svgIcon('zone')}</button>
            </div>
            <div class="ns-topgroup" role="group" aria-label="History">
              <button class="ns-btn icon-only" data-act="undo" aria-label="Undo" title="Undo (Ctrl+Z)">${svgIcon('undo')}</button>
              <button class="ns-btn icon-only" data-act="redo" aria-label="Redo" title="Redo (Ctrl+Y)">${svgIcon('redo')}</button>
            </div>
            <span class="ns-sep hide-md" aria-hidden="true"></span>
            <div class="ns-topgroup" role="group" aria-label="Simulation tools">
              <button class="ns-btn with-label" data-act="test-mode" data-mode="ping" title="Ping a destination">${svgIcon('ping')}<span class="ns-label">Ping</span></button>
              <button class="ns-btn with-label" data-act="test-mode" data-mode="port" title="Test a TCP port">${svgIcon('port')}<span class="ns-label">TCP</span></button>
              <button class="ns-btn icon-only" data-act="test-mode" data-mode="trace" aria-label="Traceroute" title="Traceroute">${svgIcon('trace')}</button>
            </div>
            <span class="ns-sep" aria-hidden="true"></span>
            <button class="ns-btn with-label" data-act="open-templates" title="Load a starter topology">${svgIcon('template')}<span class="ns-label">Templates</span></button>
            <button class="ns-btn with-label" data-act="open-vlans" title="Manage VLANs">${svgIcon('vlan')}<span class="ns-label">VLANs</span></button>
            <button class="ns-btn with-label" data-act="cycle-overlay" title="Colour devices and links by VLAN or subnet">${svgIcon('layers')}<span class="ns-label" id="ns-overlay-label">Overlay</span></button>
            <button class="ns-btn icon-only" data-act="toggle-snap" aria-label="Toggle grid snapping" title="Snap to grid">${svgIcon('magnet')}</button>
            <button class="ns-btn icon-only" data-act="show-checks" aria-label="Topology checks" title="Topology checks">${svgIcon('warning')}<span class="ns-badge-count" id="ns-issue-count" hidden>0</span></button>
            <div class="ns-spacer"></div>
            <div class="ns-topgroup" role="group" aria-label="Zoom">
              <button class="ns-btn icon-only" data-act="zoom-out" aria-label="Zoom out" title="Zoom out">${svgIcon('zoomOut')}</button>
              <span class="ns-zoom-label" id="ns-zoom-label">100%</span>
              <button class="ns-btn icon-only" data-act="zoom-in" aria-label="Zoom in" title="Zoom in">${svgIcon('zoomIn')}</button>
              <button class="ns-btn icon-only" data-act="zoom-fit" aria-label="Fit to view" title="Fit to view (F)">${svgIcon('fit')}</button>
            </div>
            <button class="ns-btn icon-only" data-act="toggle-theme" aria-label="Toggle light and dark theme" title="Toggle theme" id="ns-theme-btn">${svgIcon('moon')}</button>
            <button class="ns-btn icon-only" data-act="open-export" aria-label="Save, import or export" title="Save, import or export">${svgIcon('export')}</button>
            <button class="ns-btn icon-only ns-mobile-only" data-act="toggle-palette" aria-label="Show devices palette">${svgIcon('grid')}</button>
            <button class="ns-btn icon-only ns-mobile-only" data-act="toggle-inspector" aria-label="Show inspector">${svgIcon('list')}</button>
            <button class="ns-btn icon-only" data-act="open-help" aria-label="Onboarding help" title="Help">${svgIcon('help')}</button>
          </header>

          <div class="ns-main">
            <aside class="ns-left" aria-label="Device palette and zones">
              <div class="ns-panel-head"><h2>Devices</h2><span class="ns-hint">drag or click</span></div>
              <div class="ns-panel-scroll">
                <div class="ns-device-list" id="ns-device-palette"></div>
                <section class="ns-panel-section">
                  <div class="ns-panel-section-title"><span>Subnet zones</span><button class="ns-add-mini" data-act="tool" data-tool="zone" title="Draw subnet" aria-label="Draw subnet">${svgIcon('plus', 13)}</button></div>
                  <div class="ns-side-list" id="ns-subnet-list"></div>
                </section>
                <section class="ns-panel-section">
                  <div class="ns-panel-section-title"><span>VLANs</span><button class="ns-add-mini" data-act="open-vlans" title="Manage VLANs" aria-label="Manage VLANs">${svgIcon('plus', 13)}</button></div>
                  <div class="ns-side-list" id="ns-vlan-list"></div>
                </section>
                <section class="ns-panel-section">
                  <div class="ns-callout"><b>Tip:</b> drag from a port dot to another port to connect devices. Select a link to bring it up or down.</div>
                </section>
              </div>
            </aside>

            <div class="ns-center">
              <div class="ns-canvas-shell" id="ns-canvas-shell">
                <svg class="ns-canvas" id="ns-canvas" tabindex="0" role="application" aria-label="Network topology canvas. Add devices from the palette, then drag between port handles to create links.">
                  <g class="ns-world" id="ns-world"></g>
                  <g id="ns-overlay"></g>
                  <g id="ns-anim"></g>
                </svg>
                <div class="ns-canvas-chrome top-left">
                  <span class="ns-hint-pill" id="ns-canvas-hint">${svgIcon('cursor')} <span>Select a device to inspect it</span></span>
                </div>
                <div class="ns-canvas-chrome bottom-left">
                  <div class="ns-hint-pill" id="ns-legend"></div>
                </div>
                <div class="ns-canvas-chrome bottom-right">
                  <div class="ns-floating">
                    <button class="ns-btn icon-only" data-act="zoom-fit" aria-label="Fit topology" title="Fit topology">${svgIcon('fit')}</button>
                    <button class="ns-btn icon-only" data-act="toggle-grid" aria-label="Toggle grid" title="Toggle grid">${svgIcon('grid')}</button>
                  </div>
                </div>
                <div class="ns-empty" id="ns-empty" hidden></div>
                <div class="ns-toast-stack" id="ns-toasts" aria-live="polite"></div>
              </div>

              <section class="ns-console ${this.consoleCollapsed ? 'is-collapsed' : ''}" id="ns-console" aria-label="Simulation console">
                <div class="ns-console-head">
                  <button class="ns-btn sm icon-only" data-act="toggle-console" aria-label="Collapse simulation console" aria-expanded="${!this.consoleCollapsed}">${svgIcon('chevron', 14, 'class="ns-console-chevron"')}</button>
                  <span class="ns-console-title">${svgIcon('bolt')} Simulation</span>
                  <div class="ns-console-controls">
                    <select class="ns-select" id="ns-test-mode" aria-label="Test type">
                      <option value="ping">Ping</option>
                      <option value="port">TCP port</option>
                      <option value="trace">Traceroute</option>
                    </select>
                    <input class="ns-input" id="ns-test-port" type="number" min="1" max="65535" value="${this.testPort}" aria-label="TCP port" style="width:70px" />
                    <button class="ns-btn primary sm" data-act="run-test">${svgIcon('ping', 14)} Run</button>
                  </div>
                  <div class="ns-spacer"></div>
                  <span class="ns-hint" id="ns-sim-status" style="color:var(--ns-faint);font-size:10px">Pick a source and destination</span>
                  <button class="ns-btn sm ghost" data-act="clear-log" title="Clear simulation log">Clear</button>
                </div>
                <div class="ns-console-body" id="ns-console-body" aria-live="polite"></div>
              </section>
            </div>

            <aside class="ns-inspector" id="ns-inspector" aria-label="Properties inspector">
              <div id="ns-inspector-head"></div>
              <div class="ns-panel-scroll"><div class="ns-inspector-body" id="ns-inspector-body"></div></div>
            </aside>
          </div>
          <div id="ns-modal-root"></div>
        </div>
      `;
      this.root = this.host.querySelector('.ns-app');
      this.shell = this.root.querySelector('#ns-canvas-shell');
      this.canvas = this.root.querySelector('#ns-canvas');
      this.world = this.root.querySelector('#ns-world');
      this.overlay = this.root.querySelector('#ns-overlay');
      this.anim = this.root.querySelector('#ns-anim');
      this.toasts = this.root.querySelector('#ns-toasts');
      this.modalRoot = this.root.querySelector('#ns-modal-root');
      this.inspectorHead = this.root.querySelector('#ns-inspector-head');
      this.inspectorBody = this.root.querySelector('#ns-inspector-body');
      this.consoleEl = this.root.querySelector('#ns-console');
      this.consoleBody = this.root.querySelector('#ns-console-body');
      this.emptyEl = this.root.querySelector('#ns-empty');
      this.testModeSelect = this.root.querySelector('#ns-test-mode');
      this.testPortInput = this.root.querySelector('#ns-test-port');
      this.root.querySelector('#ns-theme-btn').innerHTML = this.theme === 'dark' ? svgIcon('sun') : svgIcon('moon');
    }

    /* ---------- event wiring ---------- */
    _bind() {
      this._onClick = this.onClick.bind(this);
      this._onChange = this.onChange.bind(this);
      this._onInput = this.onInput.bind(this);
      this._onSubmit = this.onSubmit.bind(this);
      this._onPointerDown = this.onPointerDown.bind(this);
      this._onPointerMove = this.onPointerMove.bind(this);
      this._onPointerUp = this.onPointerUp.bind(this);
      this._onKeyDown = this.onKeyDown.bind(this);
      this._onKeyUp = this.onKeyUp.bind(this);
      this._onWheel = this.onWheel.bind(this);
      this._onDragOver = this.onDragOver.bind(this);
      this._onDrop = this.onDrop.bind(this);
      this._onDragStart = this.onDragStart.bind(this);
      this._onResize = () => { if (this.root) this.updateGrid(); };
      this._onBeforeUnload = () => this._saveNow();
      this.root.addEventListener('click', this._onClick);
      this.root.addEventListener('change', this._onChange);
      this.root.addEventListener('input', this._onInput);
      this.root.addEventListener('submit', this._onSubmit);
      this.root.addEventListener('pointerdown', this._onPointerDown);
      this.root.addEventListener('dragstart', this._onDragStart);
      this.root.addEventListener('dragover', this._onDragOver);
      this.root.addEventListener('drop', this._onDrop);
      this.shell.addEventListener('wheel', this._onWheel, { passive: false });
      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('resize', this._onResize);
      window.addEventListener('beforeunload', this._onBeforeUnload);
    }

    destroy() {
      this.destroyed = true;
      this._saveNow();
      this._savePreferences();
      clearTimeout(this.saveTimer);
      this._stopAnimation();
      if (this.root) {
        this.root.removeEventListener('click', this._onClick);
        this.root.removeEventListener('change', this._onChange);
        this.root.removeEventListener('input', this._onInput);
        this.root.removeEventListener('submit', this._onSubmit);
        this.root.removeEventListener('pointerdown', this._onPointerDown);
        this.root.removeEventListener('dragstart', this._onDragStart);
        this.root.removeEventListener('dragover', this._onDragOver);
        this.root.removeEventListener('drop', this._onDrop);
      }
      if (this.shell) this.shell.removeEventListener('wheel', this._onWheel);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('beforeunload', this._onBeforeUnload);
      if (this.host) this.host.innerHTML = '';
    }

    /* ---------- full or partial rendering ---------- */
    render() {
      if (this.destroyed || !this.root) return;
      this.issues = collectIssues(this.state);
      this._pruneSelection();
      this.root.dataset.theme = this.theme;
      this.renderChrome();
      this.renderPalette();
      this.renderCanvas();
      this.renderInspector();
      this.renderConsole();
      this._scheduleSave();
    }

    renderChrome() {
      if (this.canvas) {
        this.canvas.classList.toggle('is-pan', this.tool === 'pan');
        this.canvas.classList.toggle('is-zone', this.tool === 'zone');
        this.canvas.classList.toggle('is-ping', this.tool === 'ping');
      }
      this.root.querySelectorAll('[data-act="tool"]').forEach((btn) => {
        const active = btn.dataset.tool === this.tool;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      this.root.querySelector('[data-act="undo"]').disabled = this.historyIndex <= 0;
      this.root.querySelector('[data-act="redo"]').disabled = this.historyIndex >= this.history.length - 1;
      this.root.querySelectorAll('[data-act="test-mode"]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.mode === this.testMode);
      });
      const overlayLabel = this.root.querySelector('#ns-overlay-label');
      if (overlayLabel) overlayLabel.textContent = this.overlay === 'none' ? 'Overlay' : this.overlay === 'vlan' ? 'VLAN' : 'Subnet';
      const snapBtn = this.root.querySelector('[data-act="toggle-snap"]');
      if (snapBtn) {
        snapBtn.classList.toggle('is-active', this.snap);
        snapBtn.setAttribute('aria-pressed', String(this.snap));
      }
      const issueCount = this.root.querySelector('#ns-issue-count');
      if (issueCount) {
        const count = this.issues.length;
        issueCount.hidden = count === 0;
        issueCount.textContent = String(count);
        issueCount.classList.toggle('bad', this.issues.some((i) => i.level === 'error'));
        issueCount.classList.toggle('ok', count === 0);
      }
      const themeBtn = this.root.querySelector('#ns-theme-btn');
      if (themeBtn) {
        themeBtn.innerHTML = this.theme === 'dark' ? svgIcon('sun') : svgIcon('moon');
        themeBtn.setAttribute('aria-label', this.theme === 'dark' ? 'Use light theme' : 'Use dark theme');
      }
      const modeSelect = this.root.querySelector('#ns-test-mode');
      if (modeSelect) modeSelect.value = this.testMode;
      const portInput = this.root.querySelector('#ns-test-port');
      if (portInput) {
        portInput.style.display = this.testMode === 'port' ? '' : 'none';
        portInput.value = String(this.testPort);
      }
      this.root.querySelector('#ns-zoom-label').textContent = `${Math.round(this.view.zoom * 100)}%`;
      this.root.querySelectorAll('.ns-mobile-only[data-act="toggle-palette"]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(this.root.classList.contains('mobile-left-open')));
      });
    }

    renderPalette() {
      const list = this.root.querySelector('#ns-device-palette');
      if (list) {
        list.innerHTML = TYPE_ORDER.map((type) => {
          const def = TYPES[type];
          return `<button class="ns-palette-item" draggable="true" data-palette-type="${type}" title="Drag ${esc(def.label)} to the canvas, or click to add">
            <span class="ns-palette-icon" style="color:${def.color}">${deviceIcon(type, 18)}</span>
            <span class="ns-palette-copy"><strong>${esc(def.label)}</strong><span>${esc(PALETTE_HINT[type] || def.kind)}</span></span>
          </button>`;
        }).join('');
      }
      const subnetList = this.root.querySelector('#ns-subnet-list');
      if (subnetList) {
        if (!this.state.subnets.length) {
          subnetList.innerHTML = `<div class="ns-empty-inspector" style="padding:9px 6px">No zones yet.<br>Draw one with the zone tool.</div>`;
        } else {
          subnetList.innerHTML = this.state.subnets.map((s) => {
            const count = this.state.devices.filter((d) => d.subnetId === s.id).length;
            const parsed = IP.parseCidr(s.cidr);
            const active = this.selection.has('subnet:' + s.id);
            return `<button class="ns-side-row ${active ? 'is-active' : ''}" data-act="select-subnet" data-id="${s.id}">
              <span class="ns-chip-dot" style="background:${esc(s.color)}"></span>
              <span class="ns-side-main"><strong>${esc(s.name)}</strong><small>${esc(parsed ? parsed.cidr : s.cidr || 'invalid CIDR')}</small></span>
              <span class="ns-side-count">${count}</span>
            </button>`;
          }).join('');
        }
      }
      const vlanList = this.root.querySelector('#ns-vlan-list');
      if (vlanList) {
        vlanList.innerHTML = this.state.vlans.map((v) => {
          const count = this.state.devices.filter((d) => d.vlan === v.id).length;
          return `<button class="ns-side-row" data-act="open-vlans" title="Manage VLAN ${v.id}">
            <span class="ns-chip-dot" style="background:${esc(v.color)}"></span>
            <span class="ns-side-main"><strong>VLAN ${v.id} · ${esc(v.name)}</strong><small>${count} device${count === 1 ? '' : 's'}</small></span>
          </button>`;
        }).join('');
      }
    }

    updateGrid() {
      if (!this.shell) return;
      const size = Math.max(8, 24 * this.view.zoom);
      this.shell.style.setProperty('--ns-grid-size', `${size}px`);
      this.shell.style.setProperty('--ns-grid-x', `${this.view.x}px`);
      this.shell.style.setProperty('--ns-grid-y', `${this.view.y}px`);
    }

    updateViewTransform() {
      const transform = `translate(${this.view.x.toFixed(2)} ${this.view.y.toFixed(2)}) scale(${this.view.zoom.toFixed(3)})`;
      if (this.world) this.world.setAttribute('transform', transform);
      if (this.overlay) this.overlay.setAttribute('transform', transform);
      if (this.anim) this.anim.setAttribute('transform', transform);
      this.updateGrid();
      const zoomLabel = this.root && this.root.querySelector('#ns-zoom-label');
      if (zoomLabel) zoomLabel.textContent = `${Math.round(this.view.zoom * 100)}%`;
    }

    fitView(animate = true) {
      if (!this.shell) return;
      const rect = this.shell.getBoundingClientRect();
      const pad = 76;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      this.state.subnets.forEach((s) => {
        minX = Math.min(minX, s.x); minY = Math.min(minY, s.y);
        maxX = Math.max(maxX, s.x + s.w); maxY = Math.max(maxY, s.y + s.h);
      });
      this.state.devices.forEach((d) => {
        minX = Math.min(minX, d.x); minY = Math.min(minY, d.y);
        maxX = Math.max(maxX, d.x + NODE_W); maxY = Math.max(maxY, d.y + NODE_H);
      });
      if (!Number.isFinite(minX)) {
        this.view = { x: Math.max(40, rect.width / 2 - 260), y: Math.max(30, rect.height / 2 - 180), zoom: 1 };
      } else {
        const bw = Math.max(120, maxX - minX);
        const bh = Math.max(80, maxY - minY);
        const zoom = clamp(Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh, 1.35), 0.22, 1.35);
        this.view = {
          zoom,
          x: (rect.width - bw * zoom) / 2 - minX * zoom,
          y: (rect.height - bh * zoom) / 2 - minY * zoom
        };
      }
      this.updateViewTransform();
      if (animate && this.root) this.root.querySelectorAll('.ns-canvas-chrome').forEach((el) => el.animate?.([{ opacity: .4 }, { opacity: 1 }], { duration: 220 }));
    }

    _maybeOnboard() {
      try {
        if (localStorage.getItem(ONBOARD_KEY) === '1') return;
      } catch { /* ignore */ }
      this.openModal('onboarding');
    }

    _pruneSelection() {
      const next = new Set();
      this.selection.forEach((key) => {
        const [kind, id] = key.split(':');
        if (kind === 'device' && this.state.devices.some((d) => d.id === id)) next.add(key);
        else if (kind === 'link' && this.state.links.some((l) => l.id === id)) next.add(key);
        else if (kind === 'subnet' && this.state.subnets.some((s) => s.id === id)) next.add(key);
      });
      this.selection = next;
    }

    selectionIds(kind) {
      return [...this.selection].filter((key) => key.startsWith(kind + ':')).map((key) => key.slice(kind.length + 1));
    }

    _tintFor(device) {
      if (this.overlay === 'vlan') {
        return (this.state.vlans.find((v) => v.id === device.vlan) || DEFAULT_VLAN).color;
      }
      if (this.overlay === 'subnet') {
        const zone = this.state.subnets.find((s) => s.id === device.subnetId);
        return zone ? zone.color : '#94a3b8';
      }
      return (TYPES[device.type] || TYPES.pc).color;
    }

    _linkColor(link) {
      if (this.overlay === 'none') return 'var(--ns-border-strong)';
      const device = findDevice(this.state, link.a.deviceId);
      return device ? this._tintFor(device) : 'var(--ns-border-strong)';
    }

    renderCanvas() {
      if (!this.root) return;
      const zones = this.state.subnets.map((s) => this.renderSubnet(s)).join('');
      const links = this.state.links.map((l) => this.renderLink(l)).join('');
      const devices = this.state.devices
        .slice()
        .sort((a, b) => Number(this.selection.has('device:' + a.id)) - Number(this.selection.has('device:' + b.id)))
        .map((d) => this.renderDevice(d))
        .join('');
      const handles = this.state.subnets
        .filter((subnet) => this.selection.has('subnet:' + subnet.id))
        .map((subnet) => this.renderZoneHandles(subnet))
        .join('');
      this.world.innerHTML = zones + links + devices + handles;
      this.overlay.innerHTML = '';
      this.updateViewTransform();
      this._renderOverlay();
      this.renderEmpty();
      this.renderHints();
    }

    _isSimLink(aId, bId) {
      for (let i = 0; i < this.simPath.length - 1; i += 1) {
        if ((this.simPath[i] === aId && this.simPath[i + 1] === bId) ||
            (this.simPath[i] === bId && this.simPath[i + 1] === aId)) return true;
      }
      return false;
    }

    renderSubnet(subnet) {
      const parsed = IP.parseCidr(subnet.cidr);
      const issues = issuesFor(this.issues, 'subnet', subnet.id);
      const hasError = issues.some((i) => i.level === 'error');
      const active = this.selection.has('subnet:' + subnet.id);
      const color = /^#[0-9a-f]{6}$/i.test(subnet.color) ? subnet.color : '#3b82f6';
      const count = this.state.devices.filter((d) => d.subnetId === subnet.id).length;
      const title = truncate(subnet.name, 26);
      const titleWidth = Math.max(70, Math.min(250, title.length * 7.1 + 22));
      const cidr = parsed ? parsed.cidr : (subnet.cidr || 'Invalid CIDR');
      return `<g class="ns-zone ${active ? 'is-selected' : ''}" data-subnet-id="${subnet.id}" aria-label="${esc(subnet.name)} subnet ${esc(cidr)}">
        <rect class="ns-zone-body" x="${subnet.x}" y="${subnet.y}" width="${subnet.w}" height="${subnet.h}" rx="18"
          fill="${hasError ? 'var(--ns-bad)' : color}" fill-opacity=".065"
          stroke="${hasError ? 'var(--ns-bad)' : color}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="7 5"/>
        <rect class="ns-zone-outline" x="${subnet.x}" y="${subnet.y}" width="${subnet.w}" height="${subnet.h}" rx="18"
          fill="none" stroke="${hasError ? 'var(--ns-bad)' : color}" stroke-opacity="${active ? '.95' : '.45'}" stroke-width="${active ? 2.4 : 1.4}" stroke-dasharray="7 5" pointer-events="none"/>
        <g class="ns-zone-handle" transform="translate(${subnet.x + 12} ${subnet.y + 12})" pointer-events="none">
          <rect width="${titleWidth}" height="31" rx="9" fill="${hasError ? 'var(--ns-bad-soft)' : 'var(--ns-surface)'}" stroke="${hasError ? 'var(--ns-bad)' : color}" stroke-opacity=".45"/>
          <text class="ns-zone-title" x="10" y="14" fill="${hasError ? 'var(--ns-bad)' : color}">${esc(title)}</text>
          <text class="ns-zone-sub" x="10" y="25" fill="var(--ns-muted)">${esc(cidr)} · ${count} device${count === 1 ? '' : 's'}</text>
        </g>
        ${hasError ? `<g class="ns-zone-warning" transform="translate(${subnet.x + subnet.w - 25} ${subnet.y + 14})">
          <circle r="10" fill="var(--ns-bad-soft)" stroke="var(--ns-bad)" stroke-opacity=".5"/>
          <path d="M0 -5v5.5M0 4.2v.2" stroke="var(--ns-bad)" stroke-width="1.8" stroke-linecap="round"/>
        </g>` : ''}
      </g>`;
    }

    renderZoneHandles(subnet) {
      const x = subnet.x;
      const y = subnet.y;
      const w = subnet.w;
      const h = subnet.h;
      const handles = [
        ['nw', x, y, 'nwse-resize', 'top-left'],
        ['n', x + w / 2, y, 'ns-resize', 'top'],
        ['ne', x + w, y, 'nesw-resize', 'top-right'],
        ['e', x + w, y + h / 2, 'ew-resize', 'right'],
        ['se', x + w, y + h, 'nwse-resize', 'bottom-right'],
        ['s', x + w / 2, y + h, 'ns-resize', 'bottom'],
        ['sw', x, y + h, 'nesw-resize', 'bottom-left'],
        ['w', x, y + h / 2, 'ew-resize', 'left']
      ];
      return `<g class="ns-zone-handles" data-handles-for="${subnet.id}">${handles.map(([key, px, py, cursor, label]) =>
        `<rect class="ns-zone-resize-handle" x="${(px - 5).toFixed(1)}" y="${(py - 5).toFixed(1)}" width="10" height="10" rx="2.5"
          data-zone-resize="${key}" data-subnet-id="${subnet.id}" style="cursor:${cursor}">
          <title>Resize ${esc(label)} of ${esc(subnet.name)}</title>
        </rect>`).join('')}</g>`;
    }

    renderLink(link) {
      const a = findDevice(this.state, link.a.deviceId);
      const b = findDevice(this.state, link.b.deviceId);
      if (!a || !b) return '';
      const ap = a.ports.find((p) => p.id === link.a.portId);
      const bp = b.ports.find((p) => p.id === link.b.portId);
      if (!ap || !bp) return '';
      const g = linkGeometry(a, ap, b, bp);
      const selected = this.selection.has('link:' + link.id);
      const sim = this._isSimLink(a.id, b.id);
      const color = link.up ? (selected ? 'var(--ns-accent)' : this._linkColor(link)) : 'var(--ns-bad)';
      const labelA = `${truncate(ap.name, 10)}`;
      const labelB = `${truncate(bp.name, 10)}`;
      const widthFor = (txt) => txt.length * 5.1 + 12;
      const pill = (pt, text) => {
        const w = widthFor(text);
        return `<g class="ns-port-label" transform="translate(${(pt.x - w / 2).toFixed(1)} ${(pt.y - 6).toFixed(1)})">
          <rect width="${w}" height="12" rx="4"/><text x="${w / 2}" y="8.7" text-anchor="middle">${esc(text)}</text>
        </g>`;
      };
      return `<g class="ns-link ${selected ? 'is-selected' : ''} ${link.up ? '' : 'is-down'} ${sim ? 'is-sim' : ''}" data-link-id="${link.id}" tabindex="0" role="button" aria-label="Link ${esc(a.name)} ${esc(ap.name)} to ${esc(b.name)} ${esc(bp.name)}">
        <path class="ns-link-line" d="${g.d}" stroke="${color}" aria-hidden="true"/>
        ${link.up ? '' : `<circle cx="${g.labelMid.x}" cy="${g.labelMid.y}" r="9" fill="var(--ns-bad-soft)" stroke="var(--ns-bad)" stroke-width="1.4"/>
          <path d="M${g.labelMid.x - 3.5} ${g.labelMid.y} h7" stroke="var(--ns-bad)" stroke-width="1.8" stroke-linecap="round"/>`}
        ${pill(g.labelA, labelA)}
        ${pill(g.labelB, labelB)}
        <path class="ns-link-hit" d="${g.d}" data-link-id="${link.id}"><title>${esc(a.name)} ${esc(ap.name)} ↔ ${esc(b.name)} ${esc(bp.name)}</title></path>
      </g>`;
    }

    renderDevice(device) {
      const def = TYPES[device.type] || TYPES.pc;
      const tint = this._tintFor(device);
      const selected = this.selection.has('device:' + device.id);
      const source = this.pingSource === device.id || (this.lastResult && this.lastResult.srcId === device.id);
      const target = this.lastResult && this.lastResult.dstId === device.id;
      const ipText = device.ip ? `${device.ip}${device.prefix != null ? '/' + device.prefix : ''}` : 'No IP address';
      const vlan = this.state.vlans.find((v) => v.id === device.vlan);
      const deviceIssues = issuesFor(this.issues, 'device', device.id);
      const isDown = !device.powered;
      const ports = device.ports.map((port) => {
        const off = portOffset(device, port.id);
        const used = this.state.links.some((l) =>
          (l.a.deviceId === device.id && l.a.portId === port.id) ||
          (l.b.deviceId === device.id && l.b.portId === port.id));
        const modeText = port.mode === 'trunk' ? `trunk (native ${port.vlan})` : `access VLAN ${port.vlan}`;
        return `<circle class="ns-port ${used ? 'is-used' : ''}" cx="${off.x}" cy="${off.y}" r="4.4"
          fill="var(--ns-surface-2)" stroke="${tint}" stroke-width="1.7"
          data-device-id="${device.id}" data-port-id="${port.id}">
          <title>${esc(device.name)} · ${esc(port.name)} · ${esc(modeText)}</title>
        </circle>`;
      }).join('');
      return `<g class="ns-device ${selected ? 'is-selected' : ''} ${source ? 'is-source' : ''} ${target ? 'is-target' : ''} ${isDown ? 'is-down' : ''}"
        transform="translate(${device.x} ${device.y})" data-device-id="${device.id}" tabindex="0" role="button"
        aria-label="${esc(device.name)}, ${esc(def.label)}, ${esc(ipText)}">
        <rect class="ns-device-body" x="0" y="0" width="${NODE_W}" height="${NODE_H}" rx="15"/>
        <rect x="14" y="20" width="32" height="32" rx="9" fill="${tint}" opacity=".13"/>
        <g class="ns-device-icon" transform="translate(20 26)" style="color:${isDown ? 'var(--ns-faint)' : tint}">${deviceIcon(device.type, 20)}</g>
        <text class="ns-device-name" x="54" y="34">${esc(truncate(device.name, 17))}</text>
        <text class="ns-device-kind" x="54" y="49">${esc(def.kind)}</text>
        <line x1="13" y1="64" x2="${NODE_W - 13}" y2="64" stroke="var(--ns-border)" stroke-width="1"/>
        <text class="ns-device-ip" x="14" y="81">${esc(truncate(ipText, 23))}</text>
        <g class="ns-device-badge" transform="translate(${NODE_W - 54} 71)">
          <rect width="41" height="17" rx="5"/>
          <text x="20.5" y="11.7" text-anchor="middle">VLAN ${device.vlan}</text>
        </g>
        ${isDown ? `<g class="ns-device-off" transform="translate(${NODE_W - 45} 14)">
          <rect width="31" height="16" rx="5"/><text x="15.5" y="11" text-anchor="middle">OFF</text>
        </g>` : ''}
        ${!isDown && deviceIssues.length ? `<g transform="translate(${NODE_W - 12} 13)">
          <title>${esc(deviceIssues.length + ' configuration warning' + (deviceIssues.length === 1 ? '' : 's'))}</title>
          <circle r="6" fill="var(--ns-warn-soft)" stroke="var(--ns-warn)" stroke-width="1.2"/>
          <text x="0" y="3.2" text-anchor="middle" font-size="8" font-weight="800" fill="var(--ns-warn)">!</text>
        </g>` : ''}
        ${ports}
      </g>`;
    }

    renderEmpty() {
      if (!this.emptyEl) return;
      const empty = this.state.devices.length === 0 && this.state.subnets.length === 0;
      this.emptyEl.hidden = !empty;
      if (!empty) { this.emptyEl.innerHTML = ''; return; }
      this.emptyEl.innerHTML = `<div class="ns-empty-card">
        <div class="ns-empty-icon">${deviceIcon('cloud', 28)}</div>
        <h3>Build your first network</h3>
        <p>Drag devices from the palette, connect their port dots, then draw a subnet zone to assign addresses automatically.</p>
        <div class="ns-empty-actions">
          <button class="ns-btn primary" data-act="add-device" data-type="pc">${svgIcon('plus', 14)} Add a PC</button>
          <button class="ns-btn ghost" data-act="open-templates">${svgIcon('template', 14)} Load a template</button>
          <button class="ns-btn ghost" data-act="tool" data-tool="zone">${svgIcon('zone', 14)} Draw subnet</button>
        </div>
      </div>`;
    }

    renderHints() {
      const hint = this.root && this.root.querySelector('#ns-canvas-hint');
      if (hint) {
        let text = 'Select a device to inspect it';
        let ico = 'cursor';
        if (this.tool === 'zone') { text = 'Drag on empty canvas to draw a subnet zone'; ico = 'zone'; }
        else if (this.tool === 'pan') { text = 'Drag to pan · scroll to zoom'; ico = 'hand'; }
        else if (this.tool === 'ping') {
          text = this.pingSource ? 'Now click the destination device' : 'Click a source device';
          ico = 'ping';
        } else if (!this.state.devices.length) { text = 'Drag a device from the palette to begin'; ico = 'grid'; }
        else if (this.selectionIds('device').length) { text = 'Drag to move · Alt-drag to duplicate'; ico = 'copy'; }
        else if (this.selectionIds('subnet').length) { text = 'Drag zone to move · handles resize · Alt-drag duplicates'; ico = 'zone'; }
        else if (this.testMode === 'port') { text = 'Use Ping/TCP in the toolbar, then click source → destination'; ico = 'port'; }
        hint.innerHTML = `${svgIcon(ico, 13)} <span>${esc(text)}</span>`;
      }
      const legend = this.root && this.root.querySelector('#ns-legend');
      if (legend) {
        if (this.overlay === 'none') legend.innerHTML = 'Snap ' + (this.snap ? 'on' : 'off') + ' · wheel to zoom · space to pan';
        else legend.innerHTML = this.overlay === 'vlan' ? 'Colour = VLAN membership' : 'Colour = subnet membership';
      }
      const status = this.root && this.root.querySelector('#ns-sim-status');
      if (status) {
        if (this.pingSource) {
          const d = findDevice(this.state, this.pingSource);
          status.textContent = `Source: ${d ? d.name : 'device'} — choose destination`;
        } else if (this.lastResult) {
          status.textContent = this.lastResult.ok ? 'Last test: reachable' : 'Last test: blocked';
        } else {
          status.textContent = 'Pick a source and destination';
        }
      }
    }

    _renderOverlay() {
      if (!this.overlay) return;
      let html = '';
      const g = this.gesture;
      if (g && g.kind === 'marquee' && g.box) {
        const box = g.box;
        html = `<rect class="ns-marquee" x="${Math.min(box.x1, box.x2)}" y="${Math.min(box.y1, box.y2)}" width="${Math.abs(box.x2 - box.x1)}" height="${Math.abs(box.y2 - box.y1)}" rx="4"/>`;
      }
      if (g && g.kind === 'zone' && g.box) {
        const box = g.box;
        html = `<rect class="ns-marquee" x="${Math.min(box.x1, box.x2)}" y="${Math.min(box.y1, box.y2)}" width="${Math.abs(box.x2 - box.x1)}" height="${Math.abs(box.y2 - box.y1)}" rx="14"/>`;
      }
      if (g && g.kind === 'connect' && g.to) {
        const a = findDevice(this.state, g.from.deviceId);
        const ap = a && a.ports.find((p) => p.id === g.from.portId);
        if (a && ap) {
          const p = portWorldPosition(a, ap.id);
          html = `<path class="ns-temp-link" d="M ${p.x} ${p.y} L ${g.to.x} ${g.to.y}"/>`;
        }
      }
      this.overlay.innerHTML = html;
      this.overlay.setAttribute('transform', `translate(${this.view.x.toFixed(2)} ${this.view.y.toFixed(2)}) scale(${this.view.zoom.toFixed(3)})`);
    }

    /* ---------- inspector ---------- */
    renderInspector() {
      if (!this.inspectorHead || !this.inspectorBody) return;
      const selected = [...this.selection];
      if (selected.length === 0) {
        this.renderOverview();
        return;
      }
      if (selected.length > 1) {
        this.renderMultiSelection(selected);
        return;
      }
      const [kind, id] = selected[0].split(':');
      if (kind === 'device') {
        const device = findDevice(this.state, id);
        if (device) this.renderDeviceInspector(device);
        else this.renderOverview();
      } else if (kind === 'link') {
        const link = this.state.links.find((l) => l.id === id);
        if (link) this.renderLinkInspector(link);
        else this.renderOverview();
      } else if (kind === 'subnet') {
        const subnet = this.state.subnets.find((s) => s.id === id);
        if (subnet) this.renderSubnetInspector(subnet);
        else this.renderOverview();
      } else {
        this.renderOverview();
      }
    }

    renderOverview() {
      const errors = this.issues.filter((i) => i.level === 'error').length;
      const number = (n) => String(n).padStart(2, '0');
      this.inspectorHead.innerHTML = `<div class="ns-inspector-head" style="border-bottom:1px solid var(--ns-border)">
        <div class="ns-entity-icon" style="color:var(--ns-accent)">${svgIcon('layers', 21)}</div>
        <div class="ns-inspector-title"><h2>Topology</h2><p>${this.state.devices.length} devices · ${this.state.links.length} links</p></div>
      </div>`;
      const warnings = this.issues.slice(0, 6).map((i) => this.renderWarning(i)).join('');
      this.inspectorBody.innerHTML = `
        <div class="ns-stat-grid">
          <div class="ns-stat"><strong>${number(this.state.devices.length)}</strong><span>Devices</span></div>
          <div class="ns-stat"><strong>${number(this.state.links.length)}</strong><span>Links</span></div>
          <div class="ns-stat"><strong>${number(this.state.subnets.length)}</strong><span>Subnets</span></div>
          <div class="ns-stat"><strong>${number(this.state.vlans.length)}</strong><span>VLANs</span></div>
        </div>
        ${errors ? `<div class="ns-callout" style="background:var(--ns-bad-soft);border-color:color-mix(in srgb,var(--ns-bad) 22%,transparent)"><b style="color:var(--ns-bad)">${errors} check${errors === 1 ? '' : 's'} need${errors === 1 ? 's' : ''} attention.</b> Open the warning badge in the toolbar to review all findings.</div>` : `<div class="ns-callout"><b>Health check:</b> ${this.issues.length ? this.issues.length + ' advisory note(s).' : 'no problems detected.'}</div>`}
        ${warnings ? `<div><div class="ns-section-label">Diagnostics <button class="ns-btn sm ghost" data-act="show-checks">View all</button></div><div class="ns-warning-list">${warnings}</div></div>` : ''}
        <div>
          <div class="ns-section-label">Quick start</div>
          <div class="ns-checklist">
            <div class="ns-checkline">${svgIcon('check')} Drag a device from the palette, or press <b>+</b>.</div>
            <div class="ns-checkline">${svgIcon('check')} Drag from a port dot to another port to link.</div>
            <div class="ns-checkline">${svgIcon('check')} Draw a subnet zone, then drop devices inside.</div>
            <div class="ns-checkline">${svgIcon('check')} Hold <b>Alt</b> and drag a device to duplicate it.</div>
            <div class="ns-checkline">${svgIcon('check')} Use <b>Ping</b> and click source → destination.</div>
          </div>
        </div>
        <div class="ns-actions">
          <button class="ns-btn primary" data-act="open-templates">${svgIcon('template', 14)} Templates</button>
          <button class="ns-btn ghost" data-act="open-help">${svgIcon('help', 14)} Guide</button>
        </div>
        <div class="ns-field-hint" style="text-align:center">Shortcuts: V select · H pan · Z zone · F fit · Del delete</div>
      `;
    }

    renderDeviceInspector(device) {
      const def = TYPES[device.type] || TYPES.pc;
      const tint = this._tintFor(device);
      const issues = issuesFor(this.issues, 'device', device.id);
      const ipIssue = issues.find((i) => i.key.startsWith('ip-') || i.key.startsWith('dup-'));
      const gwIssue = issues.find((i) => i.key.startsWith('gw-'));
      const zone = this.state.subnets.find((s) => s.id === device.subnetId);
      this.inspectorHead.innerHTML = `<div class="ns-inspector-head">
        <div class="ns-entity-icon" style="color:${tint}">${deviceIcon(device.type, 21)}</div>
        <div class="ns-inspector-title"><h2>${esc(device.name)}</h2><p>${esc(def.label)}${zone ? ' · ' + esc(zone.name) : ''}</p></div>
        <button class="ns-btn sm icon-only" data-act="duplicate" title="Duplicate device" aria-label="Duplicate device">${svgIcon('copy', 14)}</button>
      </div>`;
      const vlanOptions = this.state.vlans.map((v) =>
        `<option value="${v.id}" ${v.id === device.vlan ? 'selected' : ''}>${v.id} · ${esc(v.name)}</option>`).join('');
      const warningHtml = issues.length ? `<div class="ns-warning-list">${issues.slice(0, 7).map((i) => this.renderWarning(i)).join('')}</div>` : '';
      const ports = device.ports.map((port) => {
        const used = this.state.links.some((l) =>
          (l.a.deviceId === device.id && l.a.portId === port.id) ||
          (l.b.deviceId === device.id && l.b.portId === port.id));
        const vlanOpts = this.state.vlans.map((v) => `<option value="${v.id}" ${v.id === port.vlan ? 'selected' : ''}>${v.id} ${esc(v.name)}</option>`).join('');
        return `<div class="ns-port-row">
          <span class="ns-port-name" title="${esc(port.name)}"><span class="ns-port-dot" style="display:inline-block;background:${used ? 'var(--ns-good)' : 'var(--ns-border-strong)'};margin-right:5px"></span>${esc(port.name)}</span>
          <select class="ns-select" data-field="port-mode" data-device-id="${device.id}" data-port-id="${port.id}" aria-label="${esc(port.name)} mode">
            <option value="access" ${port.mode === 'access' ? 'selected' : ''}>Access</option>
            <option value="trunk" ${port.mode === 'trunk' ? 'selected' : ''}>Trunk</option>
          </select>
          <select class="ns-select" data-field="port-vlan" data-device-id="${device.id}" data-port-id="${port.id}" aria-label="${esc(port.name)} VLAN">
            ${vlanOpts}
          </select>
          <span class="ns-field-hint" title="${used ? 'Connected' : 'Free'}">${used ? '●' : '○'}</span>
        </div>`;
      }).join('');
      const routingSection = def.routing ? `
        <div>
          <div class="ns-section-label"><span>Policy / ACL</span><button class="ns-btn sm ghost" data-act="add-rule" data-device-id="${device.id}">${svgIcon('plus', 12)} Rule</button></div>
          <div class="ns-row" style="margin-bottom:6px">
            <span class="ns-row-copy"><strong>Default deny</strong><span>Block traffic with no matching rule</span></span>
            <button class="ns-switch sm" role="switch" aria-checked="${device.defaultDeny}" aria-label="Default deny" data-act="toggle-default-deny" data-device-id="${device.id}"></button>
          </div>
          ${this.renderRuleList(device)}
          <div class="ns-field-hint" style="margin-top:5px">Rules are evaluated top-down at this device. Allow wins only when it matches first.</div>
        </div>` : '';
      const services = (device.type === 'pc' || device.type === 'server')
        ? `<div class="ns-field"><label for="ns-open-ports">Open TCP ports <span class="opt">(comma separated)</span></label>
            <input class="ns-input mono" id="ns-open-ports" data-field="openPorts" value="${esc(device.openPorts.join(', '))}" placeholder="e.g. 80, 443, 22" />
            <span class="ns-field-hint">Used by the TCP port reachability test.</span></div>`
        : '';
      this.inspectorBody.innerHTML = `
        <div class="ns-row">
          <span class="ns-row-copy"><strong>Device power</strong><span>${device.powered ? 'Powered on and forwarding' : 'Powered off — traffic will fail'}</span></span>
          <button class="ns-switch" role="switch" aria-checked="${device.powered}" aria-label="Device power" data-act="toggle-device-power" data-device-id="${device.id}"></button>
        </div>
        ${warningHtml}
        <div class="ns-field-grid">
          <div class="ns-field span-2"><label for="ns-device-name">Name</label>
            <input class="ns-input" id="ns-device-name" data-field="name" value="${esc(device.name)}" maxlength="64" /></div>
          <div class="ns-field span-2"><label for="ns-device-ip">IP address</label>
            <input class="ns-input mono ${ipIssue ? 'invalid' : ''}" id="ns-device-ip" data-field="ip" value="${esc(device.ip)}" placeholder="e.g. 192.168.1.10" spellcheck="false" />
            ${ipIssue ? `<span class="ns-field-error">${esc(ipIssue.text)}</span>` : `<span class="ns-field-hint">${zone ? 'Auto-assigned from ' + esc(zone.name) : 'Manual address'}</span>`}</div>
          <div class="ns-field"><label for="ns-device-prefix">Prefix / mask</label>
            <input class="ns-input mono" id="ns-device-prefix" data-field="prefix" type="number" min="0" max="32" value="${device.prefix == null ? '' : device.prefix}" placeholder="24" />
            <span class="ns-field-hint">${device.prefix != null && IP.prefixMask(device.prefix) != null ? esc(IP.str(IP.prefixMask(device.prefix))) : 'e.g. 24'}</span></div>
          <div class="ns-field"><label for="ns-device-vlan">VLAN</label>
            <select class="ns-select" id="ns-device-vlan" data-field="vlan">${vlanOptions}</select></div>
          <div class="ns-field span-2"><label for="ns-device-gateway">Default gateway</label>
            <input class="ns-input mono ${gwIssue ? 'invalid' : ''}" id="ns-device-gateway" data-field="gateway" value="${esc(device.gateway)}" placeholder="${zone && IP.parseCidr(zone.cidr) ? IP.str((IP.parseCidr(zone.cidr).network + 1) >>> 0) : '192.168.1.1'}" spellcheck="false" />
            ${gwIssue ? `<span class="ns-field-error">${esc(gwIssue.text)}</span>` : ''}</div>
          <div class="ns-field span-2"><label>Subnet zone</label>
            <div class="ns-row" style="padding:6px 8px;background:var(--ns-input)">
              <span class="ns-row-copy"><strong>${zone ? esc(zone.name) : 'Not in a zone'}</strong><span>${zone ? esc(zone.cidr) : 'Drop this device inside a zone to auto-assign an IP'}</span></span>
              ${zone ? `<span class="ns-chip-dot" style="background:${esc(zone.color)}"></span>` : ''}
            </div>
          </div>
          ${services}
        </div>
        <div>
          <div class="ns-section-label"><span>Interfaces / ports</span><span class="ns-field-hint">${device.ports.length} port${device.ports.length === 1 ? '' : 's'}</span></div>
          <div class="ns-ports">
            <div class="ns-port-row header"><span>Port</span><span>Mode</span><span>VLAN</span><span></span></div>
            ${ports}
          </div>
          <div class="ns-field-hint" style="margin-top:5px">Access ports carry one VLAN. Trunk ports carry all VLANs; the selected VLAN is native.</div>
        </div>
        ${routingSection}
        <div class="ns-actions">
          <button class="ns-btn ghost" data-act="duplicate">${svgIcon('copy', 14)} Duplicate</button>
          <button class="ns-btn danger" data-act="delete-device" data-device-id="${device.id}">${svgIcon('trash', 14)} Delete</button>
        </div>
      `;
    }

    renderLinkInspector(link) {
      const a = findDevice(this.state, link.a.deviceId);
      const b = findDevice(this.state, link.b.deviceId);
      if (!a || !b) return;
      const ap = a.ports.find((p) => p.id === link.a.portId);
      const bp = b.ports.find((p) => p.id === link.b.portId);
      const issues = issuesFor(this.issues, 'link', link.id);
      this.inspectorHead.innerHTML = `<div class="ns-inspector-head">
        <div class="ns-entity-icon" style="color:${link.up ? 'var(--ns-good)' : 'var(--ns-bad)'}">${svgIcon('link', 21)}</div>
        <div class="ns-inspector-title"><h2>Link</h2><p>${esc(a.name)} ↔ ${esc(b.name)}</p></div>
      </div>`;
      this.inspectorBody.innerHTML = `
        <div class="ns-row">
          <span class="ns-row-copy"><strong>Link state</strong><span>${link.up ? 'Up — traffic can pass' : 'Down — simulation will fail here'}</span></span>
          <button class="ns-switch" role="switch" aria-checked="${link.up}" aria-label="Link state" data-act="toggle-link" data-link-id="${link.id}"></button>
        </div>
        ${issues.length ? `<div class="ns-warning-list">${issues.map((i) => this.renderWarning(i)).join('')}</div>` : ''}
        <div class="ns-field-grid">
          <div class="ns-field span-2"><label>Endpoint A</label><div class="ns-row" style="padding:7px 9px;background:var(--ns-input)"><span class="ns-row-copy"><strong>${esc(a.name)}</strong><span>${esc(ap ? ap.name : 'missing port')} · ${ap ? esc(ap.mode) : ''}</span></span>${svgIcon('arrow', 14)}</div></div>
          <div class="ns-field span-2"><label>Endpoint B</label><div class="ns-row" style="padding:7px 9px;background:var(--ns-input)"><span class="ns-row-copy"><strong>${esc(b.name)}</strong><span>${esc(bp ? bp.name : 'missing port')} · ${bp ? esc(bp.mode) : ''}</span></span>${svgIcon('arrow', 14)}</div></div>
        </div>
        <div class="ns-callout"><b>Test a failure:</b> flap this link down, then run a ping. The result panel explains exactly which link interrupted the path.</div>
        <div class="ns-actions"><button class="ns-btn danger" data-act="delete-link" data-link-id="${link.id}">${svgIcon('trash', 14)} Delete link</button></div>
      `;
    }

    renderSubnetInspector(subnet) {
      const issues = issuesFor(this.issues, 'subnet', subnet.id);
      const parsed = IP.parseCidr(subnet.cidr);
      const devices = this.state.devices.filter((d) => d.subnetId === subnet.id);
      const cidrIssue = issues.find((i) => i.key.startsWith('cidr-'));
      this.inspectorHead.innerHTML = `<div class="ns-inspector-head">
        <div class="ns-entity-icon" style="color:${esc(subnet.color)}">${svgIcon('zone', 21)}</div>
        <div class="ns-inspector-title"><h2>${esc(subnet.name)}</h2><p>Subnet zone · ${devices.length} device${devices.length === 1 ? '' : 's'} · ${Math.round(subnet.w)} × ${Math.round(subnet.h)}</p></div>
      </div>`;
      const calc = parsed ? `
        <div class="ns-calc">
          <div class="ns-calc-row"><span>Network</span><b>${esc(parsed.cidr)}</b></div>
          <div class="ns-calc-row"><span>Mask</span><b>${esc(parsed.maskText)}</b></div>
          <div class="ns-calc-row"><span>Broadcast</span><b>${esc(IP.str(parsed.broadcast))}</b></div>
          <div class="ns-calc-row"><span>Usable range</span><b>${esc(parsed.usable[0] + ' – ' + parsed.usable[1])}</b></div>
          <div class="ns-calc-row"><span>Usable hosts</span><b>${parsed.hostCount.toLocaleString()}</b></div>
        </div>` : `<div class="ns-warning error">${svgIcon('warning')} <span>Enter a valid CIDR to see the subnet calculator.</span></div>`;
      this.inspectorBody.innerHTML = `
        ${issues.length ? `<div class="ns-warning-list">${issues.map((i) => this.renderWarning(i)).join('')}</div>` : ''}
        <div class="ns-field-grid">
          <div class="ns-field span-2"><label for="ns-subnet-name">Name</label>
            <input class="ns-input" id="ns-subnet-name" data-field="name" value="${esc(subnet.name)}" maxlength="60" /></div>
          <div class="ns-field span-2"><label for="ns-subnet-cidr">CIDR</label>
            <input class="ns-input mono ${cidrIssue ? 'invalid' : ''}" id="ns-subnet-cidr" data-field="cidr" value="${esc(subnet.cidr)}" placeholder="192.168.10.0/24" spellcheck="false" />
            ${cidrIssue ? `<span class="ns-field-error">${esc(cidrIssue.text)}</span>` : `<span class="ns-field-hint">Changes reassign auto-assigned addresses.</span>`}</div>
          <div class="ns-field span-2"><label>Zone colour</label>
            <div class="ns-color-field"><input type="color" value="${esc(subnet.color)}" data-field="color" aria-label="Zone colour" /><input class="ns-input mono" data-field="color" value="${esc(subnet.color)}" /></div>
          </div>
        </div>
        <div>
          <div class="ns-section-label"><span>Subnet calculator</span>${parsed && parsed.prefix < 31 ? `<button class="ns-btn sm ghost" data-act="split-subnet" data-subnet-id="${subnet.id}">${svgIcon('layers', 12)} Split /${parsed.prefix + 1}</button>` : ''}</div>
          ${calc}
        </div>
        <div class="ns-callout"><b>${devices.length} device${devices.length === 1 ? '' : 's'}</b> inside this zone. Drag the zone to move it, drag a handle to resize, or hold <b>Alt</b> while dragging to duplicate it.</div>
        <div class="ns-actions">
          <button class="ns-btn ghost" data-act="duplicate-subnet" data-subnet-id="${subnet.id}">${svgIcon('copy', 14)} Duplicate</button>
          <button class="ns-btn ghost" data-act="select-devices-in-subnet" data-subnet-id="${subnet.id}">Select devices</button>
          <button class="ns-btn danger" data-act="delete-subnet" data-subnet-id="${subnet.id}">${svgIcon('trash', 14)} Delete</button>
        </div>
      `;
    }

    renderMultiSelection(selected) {
      const devices = selected.filter((k) => k.startsWith('device:')).length;
      const links = selected.filter((k) => k.startsWith('link:')).length;
      const subnets = selected.filter((k) => k.startsWith('subnet:')).length;
      this.inspectorHead.innerHTML = `<div class="ns-inspector-head">
        <div class="ns-entity-icon" style="color:var(--ns-accent)">${svgIcon('copy', 21)}</div>
        <div class="ns-inspector-title"><h2>${selected.length} items selected</h2><p>${devices} devices · ${links} links · ${subnets} zones</p></div>
      </div>`;
      this.inspectorBody.innerHTML = `
        <div class="ns-stat-grid">
          <div class="ns-stat"><strong>${devices}</strong><span>Devices</span></div>
          <div class="ns-stat"><strong>${links}</strong><span>Links</span></div>
        </div>
        <div class="ns-callout">Use <b>Shift+click</b> or drag a marquee on empty canvas to add to the selection. Moves and duplicate act on all selected devices.</div>
        <div class="ns-actions">
          <button class="ns-btn ghost" data-act="duplicate">${svgIcon('copy', 14)} Duplicate</button>
          <button class="ns-btn danger" data-act="delete-selection">${svgIcon('trash', 14)} Delete selection</button>
        </div>
      `;
    }

    renderRuleList(device) {
      const rules = this.state.rules.filter((r) => r.ownerId === device.id);
      if (!rules.length) return `<div class="ns-empty-inspector" style="padding:12px 4px">No ACL rules. ${device.defaultDeny ? 'Default-deny will block all traffic.' : 'Traffic is allowed by default.'}</div>`;
      return `<div class="ns-rule-list">${rules.map((rule, index) => `
        <div class="ns-rule">
          <span class="num">${index + 1}</span>
          <span class="action ${rule.action}">${rule.action.toUpperCase()}</span>
          <span class="ns-rule-copy"><b>${esc(ruleSummary(this.state, rule))}</b><span>${rule.enabled ? (rule.note ? esc(rule.note) : 'enabled') : 'disabled'}${rule.port !== 'any' && rule.protocol !== 'icmp' ? ' · port ' + esc(rule.port) : ''}</span></span>
          <span class="ns-rule-actions">
            <button class="ns-btn icon-only" data-act="rule-up" data-rule-id="${rule.id}" title="Move up" aria-label="Move rule up">${svgIcon('up', 11)}</button>
            <button class="ns-btn icon-only" data-act="rule-down" data-rule-id="${rule.id}" title="Move down" aria-label="Move rule down">${svgIcon('down', 11)}</button>
            <button class="ns-btn icon-only" data-act="edit-rule" data-rule-id="${rule.id}" title="Edit rule" aria-label="Edit rule">${svgIcon('list', 11)}</button>
          </span>
        </div>
      `).join('')}</div>`;
    }

    renderWarning(issue) {
      return `<div class="ns-warning ${issue.level}">${svgIcon(issue.level === 'error' ? 'warning' : 'help')}<span>${esc(issue.text)}</span></div>`;
    }

    /* ---------- simulation console ---------- */
    renderConsole() {
      if (!this.consoleEl || !this.consoleBody) return;
      this.consoleEl.classList.toggle('is-collapsed', this.consoleCollapsed);
      const toggle = this.root.querySelector('[data-act="toggle-console"]');
      if (toggle) toggle.setAttribute('aria-expanded', String(!this.consoleCollapsed));
      const modeLabel = this.testMode === 'ping' ? 'Ping' : this.testMode === 'port' ? `TCP ${this.testPort}` : 'Traceroute';
      let html = '';
      if (!this.lastResult) {
        html += `<div class="ns-result-empty">${svgIcon('ping')} <span>No simulation yet. Use the <b>Ping</b> tool, then click a source device and a destination.</span></div>`;
      } else {
        const r = this.lastResult;
        const resultMode = r.mode || this.testMode;
        const title = r.ok
          ? resultMode === 'trace' ? 'Route discovered' : resultMode === 'port' ? 'TCP port reachable' : 'Ping succeeded'
          : resultMode === 'trace' ? 'Route blocked' : resultMode === 'port' ? 'TCP port unreachable' : 'Ping failed';
        const meta = resultMode === 'port' ? `TCP ${r.port}` : resultMode === 'trace' ? 'ICMP' : 'ICMP echo';
        const source = findDevice(this.state, r.srcId);
        const dest = findDevice(this.state, r.dstId);
        html += `<div class="ns-result-card ${r.ok ? 'ok' : 'fail'}">
          <div class="ns-result-head">
            <span class="ns-result-icon">${r.ok ? svgIcon('check', 18) : svgIcon('warning', 18)}</span>
            <span class="ns-result-copy">
              <strong>${esc(title)}</strong>
              <p class="${r.ok ? '' : 'bad'}">${esc(r.ok ? r.reason : r.reason)}</p>
            </span>
            <span class="ns-result-meta">${r.ok ? (r.rtt != null ? r.rtt.toFixed(1) + ' ms' : '') : ''}<span>${esc(meta)}</span></span>
          </div>
          ${r.hops && r.hops.length ? `<div class="ns-hops">
            ${r.hops.map((hop, index) => `<span class="ns-hop"><span class="ns-hop-num">${index + 1}</span><b>${esc(truncate(hop.name, 16))}</b><span>${esc(hop.ip)}</span></span>${index < r.hops.length - 1 ? `<span class="ns-hop-arrow">${svgIcon('arrow', 12)}</span>` : ''}`).join('')}
          </div>` : ''}
          ${r.checkedRules ? `<div class="ns-field-hint" style="padding:0 12px 8px">${r.checkedRules} ACL rule${r.checkedRules === 1 ? '' : 's'} evaluated · ${source ? esc(source.name) : 'source'} → ${dest ? esc(dest.name) : 'destination'}</div>` : ''}
        </div>`;
      }
      if (this.logs.length) {
        html += `<div class="ns-log">${this.logs.slice(-6).reverse().map((log) =>
          `<div class="ns-log-row"><time>${esc(log.time)}</time><span class="${log.ok ? 'ok' : 'bad'}">${log.ok ? '✓' : '×'}</span><span>${esc(log.text)}</span></div>`).join('')}</div>`;
      }
      this.consoleBody.innerHTML = html;
      void modeLabel;
      this.renderHints();
    }

    /* ---------- history ---------- */
    commit(label, mutate) {
      const before = clone(this.state);
      try {
        mutate();
      } catch (error) {
        this.toast('Could not apply that change.', 'warning');
        return false;
      }
      if (JSON.stringify(before) === JSON.stringify(this.state)) return false;
      this._pushHistory(before, label || 'Edit');
      this.render();
      return true;
    }

    _pushHistory(before, label) {
      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push({ state: clone(this.state), label });
      if (this.history.length > 80) this.history.shift();
      this.historyIndex = this.history.length - 1;
      void before;
    }

    undo() {
      if (this.historyIndex <= 0) return;
      this.historyIndex -= 1;
      this.state = clone(this.history[this.historyIndex].state);
      this.clearSimResult(false);
      this.render();
      this.toast(`Undo · ${this.history[this.historyIndex + 1]?.label || 'edit'}`);
    }

    redo() {
      if (this.historyIndex >= this.history.length - 1) return;
      this.historyIndex += 1;
      this.state = clone(this.history[this.historyIndex].state);
      this.clearSimResult(false);
      this.render();
      this.toast(`Redo · ${this.history[this.historyIndex].label || 'edit'}`);
    }

    /* ---------- selection ---------- */
    select(key, additive = false) {
      if (!key) {
        this.selection.clear();
      } else if (additive) {
        if (this.selection.has(key)) this.selection.delete(key);
        else this.selection.add(key);
      } else {
        this.selection = new Set([key]);
      }
      this.renderCanvas();
      this.renderInspector();
      this.renderPalette();
      this.renderChrome();
      this.renderHints();
    }

    clearSelection() {
      if (!this.selection.size) return;
      this.selection.clear();
      this.renderCanvas();
      this.renderInspector();
      this.renderPalette();
      this.renderHints();
    }

    /* ---------- simulation flow ---------- */
    setTool(tool) {
      this.tool = tool;
      if (tool !== 'ping') this.pingSource = null;
      this.canvas.classList.toggle('is-pan', tool === 'pan');
      this.canvas.classList.toggle('is-zone', tool === 'zone');
      this.canvas.classList.toggle('is-ping', tool === 'ping');
      this.renderChrome();
      this.renderCanvas();
      this.renderHints();
      if (tool === 'zone') this.toast('Draw a rectangle on the canvas to create a subnet zone.');
      if (tool === 'ping') this.toast('Click a source device, then a destination.');
      if (tool === 'pan') this.toast('Drag the canvas to pan; scroll to zoom.');
    }

    setTestMode(mode) {
      if (!['ping', 'port', 'trace'].includes(mode)) return;
      this.testMode = mode;
      this.tool = 'ping';
      this.pingSource = null;
      this.canvas.classList.add('is-ping');
      this._savePreferences();
      this.renderChrome();
      this.renderCanvas();
      this.renderHints();
      this.renderConsole();
      this.toast(mode === 'ping' ? 'Ping: click source, then destination.' : mode === 'port' ? `TCP ${this.testPort}: click source, then destination.` : 'Traceroute: click source, then destination.');
    }

    handleDeviceClick(deviceId) {
      const device = findDevice(this.state, deviceId);
      if (!device) return;
      if (this.tool === 'ping') {
        if (!this.pingSource) {
          this.lastResult = null;
          this.simPath = [];
          this._stopAnimation();
          this.pingSource = deviceId;
          this.select('device:' + deviceId);
          this.renderConsole();
          this.toast(`Source: ${device.name}. Now pick a destination.`);
          this.renderHints();
          return;
        }
        if (this.pingSource === deviceId) {
          this.pingSource = null;
          this.renderCanvas();
          this.renderHints();
          this.toast('Source cleared. Pick a source device.');
          return;
        }
        const source = this.pingSource;
        this.pingSource = null;
        this.runTest(source, deviceId);
        return;
      }
      this.select('device:' + deviceId, this._shiftDown);
      this.renderHints();
    }

    runTest(srcId, dstId) {
      const src = findDevice(this.state, srcId);
      const dst = findDevice(this.state, dstId);
      if (!src || !dst) {
        this.toast('Select a source and destination device first.', 'warning');
        return;
      }
      const protocol = this.testMode === 'port' ? 'tcp' : 'icmp';
      const port = this.testMode === 'port' ? Number(this.testPort) : null;
      const result = simulate(this.state, srcId, dstId, { protocol, port });
      result.mode = this.testMode;
      this.lastResult = result;
      this.simPath = Array.isArray(result.path) ? result.path : [];
      const label = this.testMode === 'trace' ? 'Trace' : protocol === 'tcp' ? 'TCP ' + port : 'Ping';
      const text = result.ok
        ? `${label} ${src.name} → ${dst.name}: success`
        : `${label} ${src.name} → ${dst.name}: ${result.reason}`;
      this.logs.push({ time: padTime(new Date()), ok: !!result.ok, text });
      if (this.logs.length > 40) this.logs.shift();
      this.consoleCollapsed = false;
      this.select('device:' + srcId);
      this.renderConsole();
      this.renderCanvas();
      this._animateResult(result);
      this.toast(result.ok ? 'Reachable — see the hop list below.' : result.reason, result.ok ? 'success' : 'error');
    }

    runCurrentTest() {
      if (this.lastResult) {
        this.runTest(this.lastResult.srcId, this.lastResult.dstId);
        return;
      }
      const selected = this.selectionIds('device');
      if (selected.length >= 2) {
        this.runTest(selected[0], selected[1]);
        return;
      }
      if (this.pingSource && selected.length === 1 && selected[0] !== this.pingSource) {
        this.runTest(this.pingSource, selected[0]);
        return;
      }
      this.toast('Pick a source and destination with the Ping tool.', 'warning');
    }

    clearSimResult(render = true) {
      this.lastResult = null;
      this.simPath = [];
      this._stopAnimation();
      if (render) {
        this.renderCanvas();
        this.renderConsole();
      }
    }

    _animateResult(result) {
      this._stopAnimation();
      if (!this.anim || !result || !Array.isArray(result.path) || result.path.length < 2) return;
      const points = result.path.map((id) => {
        const d = findDevice(this.state, id);
        return d ? { x: d.x + NODE_W / 2, y: d.y + NODE_H / 2 } : null;
      }).filter(Boolean);
      if (points.length < 2) return;
      const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      this.anim.innerHTML = `<path class="ns-sim-path" d="${d}"/>
        <circle class="ns-packet-ring" r="10">
          <animate attributeName="r" values="5;15" dur="0.7s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values=".6;0" dur="0.7s" repeatCount="indefinite"/>
        </circle>
        <circle class="ns-packet" r="4.6"/>`;
      const ring = this.anim.querySelector('.ns-packet-ring');
      const packet = this.anim.querySelector('.ns-packet');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.style.opacity = '0';
      this.anim.appendChild(path);
      const total = Math.max(1, path.getTotalLength());
      const duration = 420 + result.path.length * 260;
      const started = performance.now();
      const step = (now) => {
        if (this.destroyed) return;
        const t = clamp((now - started) / duration, 0, 1);
        const eased = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const point = path.getPointAtLength(total * eased);
        packet.setAttribute('cx', point.x.toFixed(1));
        packet.setAttribute('cy', point.y.toFixed(1));
        ring.setAttribute('cx', point.x.toFixed(1));
        ring.setAttribute('cy', point.y.toFixed(1));
        if (t < 1) {
          this.animation = requestAnimationFrame(step);
        } else {
          packet.style.opacity = '0';
          ring.style.opacity = '0';
          this.animation = null;
          path.remove();
        }
      };
      this.animation = requestAnimationFrame(step);
    }

    _stopAnimation() {
      if (this.animation) cancelAnimationFrame(this.animation);
      this.animation = null;
      if (this.anim) this.anim.innerHTML = '';
    }

    /* ---------- theme, overlay, zoom ---------- */
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.root.dataset.theme = this.theme;
      this._savePreferences();
      this.renderChrome();
      this.renderCanvas();
      this.renderInspector();
      this.renderConsole();
      this.toast(this.theme === 'dark' ? 'Dark theme enabled' : 'Light theme enabled');
    }

    cycleOverlay() {
      this.overlay = this.overlay === 'none' ? 'vlan' : this.overlay === 'vlan' ? 'subnet' : 'none';
      this._savePreferences();
      this.renderChrome();
      this.renderCanvas();
      this.toast(this.overlay === 'none' ? 'Overlay hidden' : this.overlay === 'vlan' ? 'Colouring by VLAN' : 'Colouring by subnet');
    }

    toggleSnap() {
      this.snap = !this.snap;
      this._savePreferences();
      this.renderChrome();
      this.renderHints();
      this.toast(this.snap ? 'Grid snapping on' : 'Grid snapping off');
    }

    zoomBy(factor, atClient) {
      const rect = this.shell.getBoundingClientRect();
      const px = atClient ? atClient.x - rect.left : rect.width / 2;
      const py = atClient ? atClient.y - rect.top : rect.height / 2;
      const wx = (px - this.view.x) / this.view.zoom;
      const wy = (py - this.view.y) / this.view.zoom;
      this.view.zoom = clamp(this.view.zoom * factor, 0.2, 2.6);
      this.view.x = px - wx * this.view.zoom;
      this.view.y = py - wy * this.view.zoom;
      this.updateViewTransform();
      this._renderOverlay();
    }

    /* ---------- safe id / ip helpers ---------- */
    _usedIps(excludeId) {
      const used = new Set();
      this.state.devices.forEach((d) => {
        if (d.id !== excludeId && IP.parse(d.ip) != null) used.add(d.ip);
      });
      return used;
    }

    _zoneAt(x, y) {
      return this.state.subnets
        .filter((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h)
        .sort((a, b) => (a.w * a.h) - (b.w * b.h))
        .pop() || null;
    }

    _assignAutoIp(device, zone) {
      const parsed = IP.parseCidr(zone.cidr);
      if (!parsed) {
        device.subnetId = zone.id;
        return false;
      }
      const routing = TYPES[device.type].routing;
      const used = this._usedIps(device.id);
      const next = IP.nextFree(parsed, used, { reserveGateway: !routing, startAtGateway: routing });
      device.subnetId = zone.id;
      if (!next) {
        device.ip = '';
        device.prefix = parsed.prefix;
        device.autoIp = true;
        return false;
      }
      device.ip = next;
      device.prefix = parsed.prefix;
      device.autoIp = true;
      if (routing) device.gateway = '';
      else device.gateway = IP.str((parsed.network + 1) >>> 0);
      this._syncZoneGateway(zone.id);
      return true;
    }

    _syncZoneGateway(zoneId) {
      const zone = this.state.subnets.find((s) => s.id === zoneId);
      if (!zone) return;
      const parsed = IP.parseCidr(zone.cidr);
      if (!parsed) return;
      const routingDevice = this.state.devices.find((d) =>
        d.subnetId === zoneId && TYPES[d.type].routing && IP.parse(d.ip) != null);
      const gateway = routingDevice ? routingDevice.ip : IP.str((parsed.network + 1) >>> 0);
      this.state.devices.forEach((d) => {
        if (d.subnetId === zoneId && !TYPES[d.type].routing && d.autoIp) d.gateway = gateway;
      });
    }

    _refreshDeviceZone(device) {
      const centerX = device.x + NODE_W / 2;
      const centerY = device.y + NODE_H / 2;
      const zone = this._zoneAt(centerX, centerY);
      if (!zone) {
        device.subnetId = null;
        return;
      }
      if (device.subnetId !== zone.id) {
        device.subnetId = zone.id;
        if (TYPES[device.type].needsIp && (device.autoIp || !device.ip)) this._assignAutoIp(device, zone);
      }
    }

    /* ---------- topology edits ---------- */
    addDevice(type, x, y, options = {}) {
      if (!TYPES[type]) return null;
      const device = createDevice(type, this._snap(x - NODE_W / 2), this._snap(y - NODE_H / 2), this.state.devices);
      const zone = this._zoneAt(x, y);
      if (zone) {
        device.subnetId = zone.id;
        if (TYPES[type].needsIp) this._assignAutoIp(device, zone);
      }
      this.commit(`Add ${TYPES[type].label}`, () => {
        this.state.devices.push(device);
        if (zone) this._syncZoneGateway(zone.id);
      });
      this.select('device:' + device.id);
      if (!options.silent) this.toast(`${TYPES[type].label} added${zone ? ' to ' + zone.name : ''}.`);
      return device;
    }

    duplicateSelection() {
      const ids = this.selectionIds('device');
      if (!ids.length) {
        this.toast('Select one or more devices to duplicate.', 'warning');
        return;
      }
      const copies = [];
      this.commit('Duplicate selection', () => {
        const mapping = new Map();
        ids.forEach((id) => {
          const original = findDevice(this.state, id);
          if (!original) return;
          const copy = clone(original);
          copy.id = uid('dev');
          copy.name = `${original.name} copy`.slice(0, 64);
          copy.x += 30;
          copy.y += 30;
          copy.ports = clone(original.ports);
          mapping.set(original.id, copy);
          this.state.devices.push(copy);
          copies.push(copy);
          const zone = copy.subnetId ? this.state.subnets.find((s) => s.id === copy.subnetId) : null;
          if (zone && TYPES[copy.type].needsIp) {
            copy.autoIp = true;
            this._assignAutoIp(copy, zone);
          }
          this.state.rules.filter((r) => r.ownerId === original.id).forEach((r) => {
            this.state.rules.push({ ...r, id: uid('rule'), ownerId: copy.id });
          });
        });
        this.state.links.forEach((link) => {
          if (mapping.has(link.a.deviceId) && mapping.has(link.b.deviceId)) {
            this.state.links.push({
              id: uid('lnk'),
              a: { deviceId: mapping.get(link.a.deviceId).id, portId: link.a.portId },
              b: { deviceId: mapping.get(link.b.deviceId).id, portId: link.b.portId },
              up: link.up
            });
          }
        });
      });
      if (copies.length) {
        this.selection = new Set(copies.map((c) => 'device:' + c.id));
        this.render();
        this.toast(`${copies.length} device${copies.length === 1 ? '' : 's'} duplicated.`);
      }
    }

    deleteDevice(id) {
      const device = findDevice(this.state, id);
      if (!device) return;
      this.requestConfirm('Delete device?', `“${device.name}” and its links${TYPES[device.type].routing ? ' and ACL rules' : ''} will be removed. You can undo this.`, () => {
        this.commit('Delete device', () => {
          this.state.devices = this.state.devices.filter((d) => d.id !== id);
          this.state.links = this.state.links.filter((l) => l.a.deviceId !== id && l.b.deviceId !== id);
          this.state.rules = this.state.rules.filter((r) => r.ownerId !== id);
          this.selection.delete('device:' + id);
        });
        this.toast('Device deleted.');
      });
    }

    deleteLink(id) {
      this.commit('Delete link', () => {
        this.state.links = this.state.links.filter((l) => l.id !== id);
        this.selection.delete('link:' + id);
      });
      this.toast('Link deleted.');
    }

    deleteSubnet(id) {
      const subnet = this.state.subnets.find((s) => s.id === id);
      if (!subnet) return;
      this.requestConfirm('Delete subnet zone?', `“${subnet.name}” will be removed. Devices inside keep their addresses but are no longer tied to a zone.`, () => {
        this.commit('Delete subnet', () => {
          this.state.subnets = this.state.subnets.filter((s) => s.id !== id);
          this.state.devices.forEach((d) => { if (d.subnetId === id) d.subnetId = null; });
          this.selection.delete('subnet:' + id);
        });
        this.toast('Subnet zone deleted.');
      });
    }

    deleteSelection() {
      const devices = this.selectionIds('device');
      const links = this.selectionIds('link');
      const subnets = this.selectionIds('subnet');
      if (!devices.length && !links.length && !subnets.length) return;
      this.requestConfirm('Delete selection?', `${this.selection.size} selected item${this.selection.size === 1 ? '' : 's'} will be removed. You can undo this.`, () => {
        this.commit('Delete selection', () => {
          const deviceSet = new Set(devices);
          this.state.devices = this.state.devices.filter((d) => !deviceSet.has(d.id));
          this.state.links = this.state.links.filter((l) =>
            !links.includes(l.id) && !deviceSet.has(l.a.deviceId) && !deviceSet.has(l.b.deviceId));
          this.state.rules = this.state.rules.filter((r) => !deviceSet.has(r.ownerId));
          this.state.subnets = this.state.subnets.filter((s) => !subnets.includes(s.id));
          this.state.devices.forEach((d) => { if (subnets.includes(d.subnetId)) d.subnetId = null; });
          this.selection.clear();
        });
        this.toast('Selection deleted.');
      });
    }

    splitSubnet(id) {
      const subnet = this.state.subnets.find((s) => s.id === id);
      if (!subnet) return;
      const parsed = IP.parseCidr(subnet.cidr);
      if (!parsed || parsed.prefix >= 31) {
        this.toast('This subnet cannot be split further.', 'warning');
        return;
      }
      const newPrefix = parsed.prefix + 1;
      const half = Math.pow(2, 32 - newPrefix);
      const first = `${IP.str(parsed.network)}/${newPrefix}`;
      const second = `${IP.str((parsed.network + half) >>> 0)}/${newPrefix}`;
      const newId = uid('sub');
      this.commit('Split subnet', () => {
        subnet.cidr = first;
        subnet.name = `${subnet.name} A`.slice(0, 60);
        this.state.subnets.push({
          id: newId,
          name: `${subnet.name.replace(/ A$/, '')} B`.slice(0, 60),
          cidr: second,
          color: subnet.color,
          x: subnet.x + subnet.w + 26,
          y: subnet.y,
          w: Math.max(230, Math.round(subnet.w / 2)),
          h: subnet.h
        });
        this.state.devices.forEach((d) => {
          if (d.autoIp && TYPES[d.type].needsIp) {
            const zone = this.state.subnets.find((z) => z.id === d.subnetId);
            if (zone && IP.parseCidr(zone.cidr) && !IP.contains(zone.cidr, d.ip)) {
              const target = this._zoneAt(d.x + NODE_W / 2, d.y + NODE_H / 2);
              if (target) this._assignAutoIp(d, target);
            }
          }
        });
      });
      this.toast(`Split into ${first} and ${second}.`);
    }

    /* ---------- click routing ---------- */
    onClick(event) {
      const palette = event.target.closest('[data-palette-type]');
      if (palette) {
        const rect = this.shell.getBoundingClientRect();
        const world = this.screenToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);
        this.addDevice(palette.dataset.paletteType, world.x, world.y);
        return;
      }
      const target = event.target.closest('[data-act]');
      if (!target) {
        if (event.target.closest('.ns-canvas')) return;
        return;
      }
      if (target.disabled) return;
      const act = target.dataset.act;
      this._shiftDown = event.shiftKey;
      switch (act) {
        case 'tool': this.setTool(target.dataset.tool); break;
        case 'undo': this.undo(); break;
        case 'redo': this.redo(); break;
        case 'test-mode': this.setTestMode(target.dataset.mode); break;
        case 'run-test': this.runCurrentTest(); break;
        case 'open-templates': this.openModal('templates'); break;
        case 'open-vlans': this.openModal('vlans'); break;
        case 'open-export': this.openModal('export'); break;
        case 'open-help': this.openModal('onboarding'); break;
        case 'cycle-overlay': this.cycleOverlay(); break;
        case 'toggle-snap': this.toggleSnap(); break;
        case 'toggle-grid': this.showGrid = !this.showGrid; this.shell.classList.toggle('grid-hidden', !this.showGrid); break;
        case 'show-checks': this.openModal('checks'); break;
        case 'zoom-in': this.zoomBy(1.18); break;
        case 'zoom-out': this.zoomBy(1 / 1.18); break;
        case 'zoom-fit': this.fitView(); break;
        case 'toggle-theme': this.toggleTheme(); break;
        case 'toggle-palette': this.root.classList.toggle('mobile-left-open'); this.root.classList.remove('mobile-right-open'); break;
        case 'toggle-inspector': this.root.classList.toggle('mobile-right-open'); this.root.classList.remove('mobile-left-open'); break;
        case 'add-device': {
          const rect = this.shell.getBoundingClientRect();
          const world = this.screenToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);
          this.addDevice(target.dataset.type || 'pc', world.x, world.y);
          break;
        }
        case 'toggle-console':
          this.consoleCollapsed = !this.consoleCollapsed;
          this._savePreferences();
          this.renderConsole();
          break;
        case 'clear-log':
          this.logs = [];
          this.lastResult = null;
          this.simPath = [];
          this._stopAnimation();
          this.renderCanvas();
          this.renderConsole();
          break;
        case 'select-subnet': this.select('subnet:' + target.dataset.id); break;
        case 'select-devices-in-subnet': {
          const ids = this.state.devices.filter((d) => d.subnetId === target.dataset.subnetId).map((d) => 'device:' + d.id);
          this.selection = new Set(ids);
          this.renderCanvas(); this.renderInspector(); this.renderPalette(); this.renderHints();
          if (!ids.length) this.toast('No devices inside this zone.', 'warning');
          break;
        }
        case 'toggle-device-power': {
          const device = findDevice(this.state, target.dataset.deviceId);
          if (!device) break;
          this.commit('Toggle device power', () => { device.powered = !device.powered; });
          break;
        }
        case 'toggle-link': {
          const link = this.state.links.find((l) => l.id === target.dataset.linkId);
          if (!link) break;
          this.commit('Toggle link', () => { link.up = !link.up; });
          break;
        }
        case 'toggle-default-deny': {
          const device = findDevice(this.state, target.dataset.deviceId);
          if (!device) break;
          this.commit('Toggle default deny', () => { device.defaultDeny = !device.defaultDeny; });
          break;
        }
        case 'delete-vlan': this.deleteVlan(Number(target.dataset.vlanId)); break;
        case 'onboard-home': this.dismissOnboarding(); break;
        case 'duplicate': this.duplicateSelection(); break;
        case 'delete-device': this.deleteDevice(target.dataset.deviceId); break;
        case 'delete-link': this.deleteLink(target.dataset.linkId); break;
        case 'delete-subnet': this.deleteSubnet(target.dataset.subnetId); break;
        case 'delete-selection': this.deleteSelection(); break;
        case 'split-subnet': this.splitSubnet(target.dataset.subnetId); break;
        case 'duplicate-subnet': this.duplicateSubnet(target.dataset.subnetId); break;
        case 'add-rule': this.openRuleModal(null, target.dataset.deviceId); break;
        case 'edit-rule': this.openRuleModal(target.dataset.ruleId); break;
        case 'delete-rule': this.deleteRule(target.dataset.ruleId); break;
        case 'rule-up':
        case 'rule-down': this.moveRule(target.dataset.ruleId, act === 'rule-up' ? -1 : 1); break;
        case 'close-modal': this.closeModal(); break;
        case 'confirm-yes': {
          const callback = this.modal && this.modal.onConfirm;
          this.closeModal();
          if (typeof callback === 'function') callback();
          break;
        }
        case 'apply-template': this.applyTemplate(target.dataset.template); break;
        case 'start-empty': this.applyTemplate('empty', this.modal && this.modal.kind === 'onboarding' ? { force: true } : {}); break;
        case 'dismiss-onboard': this.dismissOnboarding(); break;
        case 'export-json': this.exportJSON(); break;
        case 'export-svg': this.exportSVG(); break;
        case 'export-png': this.exportPNG(); break;
        case 'load-autosave': this.restoreAutosave(); break;
        case 'load-project': this.loadLocalProject(target.dataset.projectId); break;
        case 'delete-project': this.deleteLocalProject(target.dataset.projectId); break;
        case 'import-json': {
          const input = this.modalRoot.querySelector('#ns-import-file');
          if (input) input.click();
          break;
        }
        case 'modal-backdrop': this.closeModal(); break;
        default: break;
      }
    }

    /* ---------- form changes ---------- */
    onChange(event) {
      const el = event.target;
      if (el.id === 'ns-import-file') {
        const file = el.files && el.files[0];
        if (file) this.readImportFile(file);
        return;
      }
      if (this.modalRoot && this.modalRoot.contains(el) && (el.name === 'color' || el.name === 'colorText')) {
        let value = String(el.value || '').trim();
        if (/^[0-9a-f]{6}$/i.test(value)) value = '#' + value;
        if (!/^#[0-9a-f]{6}$/i.test(value)) return;
        const color = this.modalRoot.querySelector('input[name="color"]');
        const text = this.modalRoot.querySelector('input[name="colorText"]');
        if (color) color.value = value;
        if (text) text.value = value;
        if (this.modal && this.modal.draft) this.modal.draft.color = value;
        return;
      }
      if (el.name === 'protocol' && this.modalRoot && this.modalRoot.contains(el)) {
        const form = el.closest('form');
        const port = form && form.querySelector('[name="port"]');
        if (port) {
          const noPort = el.value === 'icmp' || el.value === 'any';
          port.disabled = noPort;
          if (noPort) port.value = 'any';
        }
        return;
      }
      if (el.id === 'ns-test-mode') {
        this.setTestMode(el.value);
        return;
      }
      if (el.id === 'ns-test-port') {
        const port = parseInt(el.value, 10);
        if (Number.isInteger(port) && port > 0 && port < 65536) {
          this.testPort = port;
          this._savePreferences();
          this.renderConsole();
          this.renderChrome();
        }
        return;
      }
      if (el.dataset.modalField) {
        if (this.modal && this.modal.draft) this.modal.draft[el.dataset.modalField] = el.type === 'checkbox' ? el.checked : el.value;
        return;
      }
      if (el.dataset.vlanField) {
        this.updateVlanField(el);
        return;
      }
      const field = el.dataset.field;
      if (!field) return;
      if (el.dataset.deviceId && (field === 'port-mode' || field === 'port-vlan')) {
        const device = findDevice(this.state, el.dataset.deviceId);
        const port = device && device.ports.find((p) => p.id === el.dataset.portId);
        if (!port) return;
        this.commit('Update port VLAN', () => {
          if (field === 'port-mode') port.mode = el.value === 'trunk' ? 'trunk' : 'access';
          else port.vlan = clamp(parseInt(el.value, 10) || 1, 1, 4094);
        });
        return;
      }
      if (field === 'color') {
        const subnet = this.state.subnets.find((s) => this.selection.has('subnet:' + s.id));
        if (!subnet) return;
        let value = String(el.value || '').trim();
        if (/^[0-9a-f]{6}$/i.test(value)) value = '#' + value;
        if (!/^#[0-9a-f]{6}$/i.test(value)) {
          this.toast('Use a 6-digit hex colour such as #3b82f6.', 'warning');
          return;
        }
        this.commit('Change zone colour', () => { subnet.color = value; });
        return;
      }
      const selected = [...this.selection];
      if (selected.length !== 1) return;
      const [kind, id] = selected[0].split(':');
      if (kind === 'device') {
        const device = findDevice(this.state, id);
        if (!device) return;
        if (field === 'name') {
          const value = String(el.value || '').trim().slice(0, 64) || TYPES[device.type].label;
          this.commit('Rename device', () => { device.name = value; });
          return;
        }
        if (field === 'ip') {
          const value = String(el.value || '').trim();
          this.commit('Change IP address', () => {
            device.ip = value;
            device.autoIp = false;
            if (value && IP.parse(value) != null) {
              const zone = this.state.subnets.find((s) => s.id === device.subnetId) || this._zoneAt(device.x + NODE_W / 2, device.y + NODE_H / 2);
              if (zone) {
                const parsed = IP.parseCidr(zone.cidr);
                if (parsed) {
                  device.subnetId = zone.id;
                  if (device.prefix == null) device.prefix = parsed.prefix;
                }
              }
            }
          });
          return;
        }
        if (field === 'prefix') {
          const raw = String(el.value || '').trim();
          if (raw === '') {
            this.commit('Clear prefix', () => { device.prefix = null; device.autoIp = false; });
          } else {
            const value = parseInt(raw, 10);
            if (!Number.isInteger(value) || value < 0 || value > 32) {
              this.toast('Prefix must be between 0 and 32.', 'warning');
              return;
            }
            this.commit('Change prefix', () => { device.prefix = value; device.autoIp = false; });
          }
          return;
        }
        if (field === 'gateway') {
          const value = String(el.value || '').trim();
          this.commit('Change gateway', () => { device.gateway = value; device.autoIp = false; });
          return;
        }
        if (field === 'vlan') {
          const value = parseInt(el.value, 10);
          if (!Number.isInteger(value)) return;
          this.commit('Change device VLAN', () => { device.vlan = value; });
          return;
        }
        if (field === 'openPorts') {
          const ports = String(el.value || '').split(',')
            .map((p) => parseInt(p.trim(), 10))
            .filter((p) => Number.isInteger(p) && p > 0 && p < 65536);
          this.commit('Update open services', () => { device.openPorts = [...new Set(ports)]; });
          return;
        }
      }
      if (kind === 'subnet') {
        const subnet = this.state.subnets.find((s) => s.id === id);
        if (!subnet) return;
        if (field === 'name') {
          const value = String(el.value || '').trim().slice(0, 60) || 'Subnet';
          this.commit('Rename subnet', () => { subnet.name = value; });
          return;
        }
        if (field === 'cidr') {
          const value = String(el.value || '').trim();
          const parsed = IP.parseCidr(value);
          this.commit('Change subnet CIDR', () => {
            subnet.cidr = parsed ? parsed.cidr : value;
            if (parsed) {
              this.state.devices.forEach((d) => {
                if (d.subnetId === subnet.id && d.autoIp && TYPES[d.type].needsIp) this._assignAutoIp(d, subnet);
              });
              this._syncZoneGateway(subnet.id);
            }
          });
          return;
        }
      }
    }

    onInput(event) {
      const el = event.target;
      if (this.modalRoot && this.modalRoot.contains(el) && (el.name === 'color' || el.name === 'colorText')) {
        let value = String(el.value || '').trim();
        if (/^[0-9a-f]{6}$/i.test(value)) value = '#' + value;
        if (/^#[0-9a-f]{6}$/i.test(value)) {
          const color = this.modalRoot.querySelector('input[name="color"]');
          const text = this.modalRoot.querySelector('input[name="colorText"]');
          if (color) color.value = value;
          if (text) text.value = value;
          if (this.modal && this.modal.draft) this.modal.draft.color = value;
        }
        return;
      }
      if (this.modal && this.modal.kind === 'subnet' && (el.name === 'cidr' || el.name === 'name')) {
        if (el.name === 'cidr') this.updateSubnetCalcPreview();
        return;
      }
      if (el.id === 'ns-test-port') {
        const port = parseInt(el.value, 10);
        if (Number.isInteger(port) && port > 0 && port < 65536) {
          this.testPort = port;
          this._savePreferences();
        }
      }
      if (el.dataset.modalField && this.modal && this.modal.draft) {
        this.modal.draft[el.dataset.modalField] = el.value;
        if (this.modal.kind === 'subnet') this.updateSubnetCalcPreview();
      }
      if (el.id === 'ns-rule-port') {
        const form = el.closest('form');
        if (form) {
          const proto = form.querySelector('[name="protocol"]');
          el.disabled = proto && proto.value === 'icmp';
        }
      }
    }

    onSubmit(event) {
      const form = event.target.closest('form[data-modal-form]');
      if (!form) return;
      event.preventDefault();
      if (form.dataset.modalForm === 'subnet') this.submitSubnetModal(form);
      else if (form.dataset.modalForm === 'rule') this.submitRuleModal(form);
      else if (form.dataset.modalForm === 'vlan') this.submitVlanModal(form);
      else if (form.dataset.modalForm === 'save-project') {
        const name = new FormData(form).get('name');
        this.saveLocalProject(name);
      }
    }

    /* ---------- pointer interactions ---------- */
    screenToWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left - this.view.x) / this.view.zoom,
        y: (clientY - rect.top - this.view.y) / this.view.zoom
      };
    }

    _snap(value) {
      return this.snap ? Math.round(value / 20) * 20 : Math.round(value);
    }

    onPointerDown(event) {
      if (this.modal) return;
      if (event.button !== 0 && event.button !== 1) return;
      const target = event.target;
      if (!target.closest('.ns-canvas')) return;
      this._shiftDown = event.shiftKey;
      if (event.button === 1 || this.tool === 'pan' || this.spaceDown) {
        event.preventDefault();
        this.startPan(event);
        return;
      }
      const resizeEl = target.closest('[data-zone-resize]');
      if (resizeEl && event.button === 0) {
        event.preventDefault();
        const subnetId = resizeEl.dataset.subnetId;
        if (!this.selection.has('subnet:' + subnetId)) this.select('subnet:' + subnetId);
        this.startZoneResize(event, subnetId, resizeEl.dataset.zoneResize);
        return;
      }
      const portEl = target.closest('.ns-port');
      if (portEl && event.button === 0 && this.tool !== 'ping') {
        this.startConnect(event, portEl.dataset.deviceId, portEl.dataset.portId);
        return;
      }
      const linkEl = target.closest('.ns-link-hit');
      if (linkEl && event.button === 0) {
        event.preventDefault();
        this.select('link:' + linkEl.dataset.linkId, event.shiftKey);
        return;
      }
      const deviceEl = target.closest('.ns-device');
      if (deviceEl && event.button === 0) {
        event.preventDefault();
        const deviceId = deviceEl.dataset.deviceId;
        if (this.tool === 'ping') {
          this.handleDeviceClick(deviceId);
          return;
        }
        const key = 'device:' + deviceId;
        if (event.shiftKey) {
          this.select(key, true);
          return;
        }
        if (!this.selection.has(key)) this.select(key);
        this.startDeviceDrag(event, { altDuplicate: !!event.altKey });
        return;
      }
      const zoneEl = target.closest('.ns-zone');
      if (zoneEl && event.button === 0) {
        event.preventDefault();
        const subnetId = zoneEl.dataset.subnetId;
        if (event.shiftKey) {
          this.select('subnet:' + subnetId, true);
          return;
        }
        if (!this.selection.has('subnet:' + subnetId)) this.select('subnet:' + subnetId);
        this.startZoneDrag(event, subnetId, { altDuplicate: !!event.altKey });
        return;
      }
      if (this.tool === 'zone') {
        event.preventDefault();
        this.startZoneDraw(event);
        return;
      }
      if (event.button === 0) this.startMarquee(event);
    }

    startDeviceDrag(event, options = {}) {
      const start = this.screenToWorld(event.clientX, event.clientY);
      const devices = this.selectionIds('device')
        .map((id) => findDevice(this.state, id))
        .filter(Boolean)
        .map((d) => ({ id: d.id, x: d.x, y: d.y }));
      this.gesture = {
        kind: 'device', start, devices,
        before: clone(this.state), moved: false,
        selection: new Set(this.selection),
        altDuplicate: !!options.altDuplicate, duplicated: false
      };
      this.canvas.classList.add('is-dragging');
      if (this.gesture.altDuplicate) this.canvas.classList.add('is-duplicating');
    }

    _duplicateForDrag(gesture) {
      const sources = gesture.devices
        .map((entry) => findDevice(this.state, entry.id))
        .filter(Boolean);
      if (!sources.length) return;
      const mapping = new Map();
      const copies = [];
      sources.forEach((original) => {
        const copy = clone(original);
        copy.id = uid('dev');
        copy.name = `${original.name} copy`.slice(0, 64);
        copy.x = original.x;
        copy.y = original.y;
        copy.ports = clone(original.ports);
        this.state.devices.push(copy);
        mapping.set(original.id, copy);
        copies.push(copy);
        const zone = copy.subnetId ? this.state.subnets.find((s) => s.id === copy.subnetId) : null;
        if (zone && TYPES[copy.type].needsIp) {
          copy.autoIp = true;
          this._assignAutoIp(copy, zone);
        }
        this.state.rules
          .filter((rule) => rule.ownerId === original.id)
          .forEach((rule) => this.state.rules.push({ ...rule, id: uid('rule'), ownerId: copy.id }));
      });
      this.state.links.forEach((link) => {
        const a = mapping.get(link.a.deviceId);
        const b = mapping.get(link.b.deviceId);
        if (!a || !b) return;
        this.state.links.push({
          id: uid('lnk'),
          a: { deviceId: a.id, portId: link.a.portId },
          b: { deviceId: b.id, portId: link.b.portId },
          up: link.up
        });
      });
      this.selection = new Set(copies.map((copy) => 'device:' + copy.id));
      gesture.devices = copies.map((copy) => ({ id: copy.id, x: copy.x, y: copy.y }));
      gesture.duplicated = true;
      this.renderInspector();
      this.renderPalette();
    }

    startZoneDrag(event, subnetId, options = {}) {
      const subnet = this.state.subnets.find((s) => s.id === subnetId);
      if (!subnet) return;
      const start = this.screenToWorld(event.clientX, event.clientY);
      this.gesture = {
        kind: 'zoneMove', subnetId, start,
        rect: { x: subnet.x, y: subnet.y, w: subnet.w, h: subnet.h },
        before: clone(this.state), moved: false,
        selection: new Set(this.selection),
        altDuplicate: !!options.altDuplicate, duplicated: false
      };
      this.canvas.classList.add('is-zone-moving');
      if (this.gesture.altDuplicate) this.canvas.classList.add('is-duplicating');
    }

    startZoneResize(event, subnetId, handle) {
      const subnet = this.state.subnets.find((s) => s.id === subnetId);
      if (!subnet) return;
      const start = this.screenToWorld(event.clientX, event.clientY);
      this.gesture = {
        kind: 'zoneResize', subnetId, handle, start,
        rect: { x: subnet.x, y: subnet.y, w: subnet.w, h: subnet.h },
        before: clone(this.state), moved: false,
        selection: new Set(this.selection)
      };
      this.canvas.classList.add('is-resizing');
    }

    _duplicateZoneForDrag(gesture) {
      const original = this.state.subnets.find((s) => s.id === gesture.subnetId);
      if (!original) return;
      const copy = {
        ...clone(original),
        id: uid('sub'),
        name: `${original.name} copy`.slice(0, 60)
      };
      this.state.subnets.push(copy);
      gesture.subnetId = copy.id;
      gesture.rect = { x: copy.x, y: copy.y, w: copy.w, h: copy.h };
      gesture.duplicated = true;
      this.selection = new Set(['subnet:' + copy.id]);
      this.renderInspector();
      this.renderPalette();
    }

    _resizeZoneRect(rect, handle, dx, dy) {
      const minW = 140;
      const minH = 90;
      let left = rect.x;
      let top = rect.y;
      let right = rect.x + rect.w;
      let bottom = rect.y + rect.h;
      if (handle.includes('w')) left = this._snap(rect.x + dx);
      if (handle.includes('e')) right = this._snap(rect.x + rect.w + dx);
      if (handle.includes('n')) top = this._snap(rect.y + dy);
      if (handle.includes('s')) bottom = this._snap(rect.y + rect.h + dy);
      if (right - left < minW) {
        if (handle.includes('w')) left = right - minW;
        else right = left + minW;
      }
      if (bottom - top < minH) {
        if (handle.includes('n')) top = bottom - minH;
        else bottom = top + minH;
      }
      return {
        x: Math.round(left), y: Math.round(top),
        w: Math.max(minW, Math.round(right - left)),
        h: Math.max(minH, Math.round(bottom - top))
      };
    }

    _reconcileZoneMembership(zoneId) {
      const zone = this.state.subnets.find((s) => s.id === zoneId);
      if (!zone) return;
      const inside = (device) => {
        const cx = device.x + NODE_W / 2;
        const cy = device.y + NODE_H / 2;
        return cx >= zone.x && cx <= zone.x + zone.w && cy >= zone.y && cy <= zone.y + zone.h;
      };
      this.state.devices.forEach((device) => {
        if (inside(device)) {
          if (!device.subnetId) {
            device.subnetId = zone.id;
            if (TYPES[device.type].needsIp && (device.autoIp || !device.ip)) this._assignAutoIp(device, zone);
          }
        } else if (device.subnetId === zone.id) {
          device.subnetId = null;
        }
      });
      this._syncZoneGateway(zone.id);
    }

    duplicateSubnet(id) {
      const original = this.state.subnets.find((s) => s.id === id);
      if (!original) return;
      const copy = {
        ...clone(original),
        id: uid('sub'),
        name: `${original.name} copy`.slice(0, 60),
        x: original.x + original.w + 26,
        y: original.y
      };
      this.commit('Duplicate subnet', () => { this.state.subnets.push(copy); });
      this.selection = new Set(['subnet:' + copy.id]);
      this.render();
      this.toast(`Duplicated “${original.name}”.`);
    }

    startPan(event) {
      this.gesture = {
        kind: 'pan',
        clientX: event.clientX, clientY: event.clientY,
        viewX: this.view.x, viewY: this.view.y
      };
      this.canvas.classList.add('is-panning');
    }

    startMarquee(event) {
      const p = this.screenToWorld(event.clientX, event.clientY);
      this.gesture = {
        kind: 'marquee',
        start: p,
        box: { x1: p.x, y1: p.y, x2: p.x, y2: p.y },
        additive: event.shiftKey
      };
      this._renderOverlay();
    }

    startZoneDraw(event) {
      const p = this.screenToWorld(event.clientX, event.clientY);
      this.gesture = {
        kind: 'zone',
        start: p,
        box: { x1: p.x, y1: p.y, x2: p.x, y2: p.y }
      };
      this._renderOverlay();
    }

    startConnect(event, deviceId, portId) {
      const device = findDevice(this.state, deviceId);
      const port = device && device.ports.find((p) => p.id === portId);
      if (!device || !port) return;
      const used = this.state.links.find((l) =>
        (l.a.deviceId === deviceId && l.a.portId === portId) ||
        (l.b.deviceId === deviceId && l.b.portId === portId));
      if (used) {
        this.select('link:' + used.id);
        this.toast('That port is already connected. Select the link to inspect it.', 'warning');
        return;
      }
      event.preventDefault();
      const p = this.screenToWorld(event.clientX, event.clientY);
      this.gesture = { kind: 'connect', from: { deviceId, portId }, to: p };
      this.canvas.classList.add('is-connecting');
      this._renderOverlay();
    }

    onPointerMove(event) {
      const g = this.gesture;
      if (!g) return;
      if (g.kind === 'device') {
        const p = this.screenToWorld(event.clientX, event.clientY);
        const dx = p.x - g.start.x;
        const dy = p.y - g.start.y;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) g.moved = true;
        if (g.altDuplicate && !g.moved) return;
        if (g.altDuplicate && !g.duplicated) this._duplicateForDrag(g);
        const selected = new Set(this.selectionIds('device'));
        this.state.devices.forEach((device) => {
          if (!selected.has(device.id)) return;
          const start = g.devices.find((d) => d.id === device.id);
          if (!start) return;
          device.x = this._snap(start.x + dx);
          device.y = this._snap(start.y + dy);
        });
        this.renderCanvas();
        return;
      }
      if (g.kind === 'zoneMove') {
        const p = this.screenToWorld(event.clientX, event.clientY);
        const dx = p.x - g.start.x;
        const dy = p.y - g.start.y;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) g.moved = true;
        if (g.altDuplicate && !g.moved) return;
        if (g.altDuplicate && !g.duplicated) this._duplicateZoneForDrag(g);
        const subnet = this.state.subnets.find((s) => s.id === g.subnetId);
        if (subnet) {
          subnet.x = this._snap(g.rect.x + dx);
          subnet.y = this._snap(g.rect.y + dy);
          this.renderCanvas();
        }
        return;
      }
      if (g.kind === 'zoneResize') {
        const p = this.screenToWorld(event.clientX, event.clientY);
        const dx = p.x - g.start.x;
        const dy = p.y - g.start.y;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) g.moved = true;
        const subnet = this.state.subnets.find((s) => s.id === g.subnetId);
        if (subnet) {
          const next = this._resizeZoneRect(g.rect, g.handle, dx, dy);
          subnet.x = next.x;
          subnet.y = next.y;
          subnet.w = next.w;
          subnet.h = next.h;
          this.renderCanvas();
        }
        return;
      }
      if (g.kind === 'pan') {
        this.view.x = g.viewX + (event.clientX - g.clientX);
        this.view.y = g.viewY + (event.clientY - g.clientY);
        this.updateViewTransform();
        this._renderOverlay();
        return;
      }
      if (g.kind === 'marquee' || g.kind === 'zone') {
        const p = this.screenToWorld(event.clientX, event.clientY);
        g.box.x2 = p.x;
        g.box.y2 = p.y;
        this._renderOverlay();
        return;
      }
      if (g.kind === 'connect') {
        g.to = this.screenToWorld(event.clientX, event.clientY);
        this._renderOverlay();
      }
    }

    onPointerUp(event) {
      const g = this.gesture;
      if (!g) return;
      this.gesture = null;
      this.canvas.classList.remove('is-dragging', 'is-panning', 'is-connecting', 'is-duplicating', 'is-zone-moving', 'is-resizing');
      if (g.kind === 'device') {
        const moved = g.moved;
        if (moved) {
          const selectedIds = this.selectionIds('device');
          selectedIds.forEach((id) => {
            const device = findDevice(this.state, id);
            if (device) this._refreshDeviceZone(device);
          });
          this._pushHistory(g.before, g.duplicated ? 'Duplicate by Alt-drag' : 'Move devices');
          this.render();
          if (g.duplicated) {
            this.toast(`${g.devices.length} device${g.devices.length === 1 ? '' : 's'} duplicated.`);
          }
        } else {
          this._renderOverlay();
        }
        return;
      }
      if (g.kind === 'zoneMove' || g.kind === 'zoneResize') {
        if (g.moved) {
          this._reconcileZoneMembership(g.subnetId);
          this._pushHistory(g.before, g.duplicated ? 'Duplicate subnet by Alt-drag' : g.kind === 'zoneResize' ? 'Resize subnet' : 'Move subnet');
          this.render();
          if (g.duplicated) this.toast('Subnet duplicated.');
        } else {
          this._renderOverlay();
        }
        return;
      }
      if (g.kind === 'pan') {
        this._renderOverlay();
        return;
      }
      if (g.kind === 'marquee') {
        const { x1, y1, x2, y2 } = g.box;
        const box = {
          x1: Math.min(x1, x2), y1: Math.min(y1, y2),
          x2: Math.max(x1, x2), y2: Math.max(y1, y2)
        };
        const moved = Math.abs(box.x2 - box.x1) > 4 || Math.abs(box.y2 - box.y1) > 4;
        if (!moved) {
          if (!g.additive) this.clearSelection();
          this.overlay.innerHTML = '';
          return;
        }
        const base = g.additive ? new Set(this.selection) : new Set();
        this.state.devices.forEach((device) => {
          const cx = device.x + NODE_W / 2;
          const cy = device.y + NODE_H / 2;
          if (cx >= box.x1 && cx <= box.x2 && cy >= box.y1 && cy <= box.y2) base.add('device:' + device.id);
        });
        this.state.subnets.forEach((subnet) => {
          const cx = subnet.x + subnet.w / 2;
          const cy = subnet.y + subnet.h / 2;
          if (cx >= box.x1 && cx <= box.x2 && cy >= box.y1 && cy <= box.y2) base.add('subnet:' + subnet.id);
        });
        this.selection = base;
        this.renderCanvas();
        this.renderInspector();
        this.renderPalette();
        this._renderOverlay();
        return;
      }
      if (g.kind === 'zone') {
        const x1 = this._snap(Math.min(g.box.x1, g.box.x2));
        const y1 = this._snap(Math.min(g.box.y1, g.box.y2));
        const x2 = this._snap(Math.max(g.box.x1, g.box.x2));
        const y2 = this._snap(Math.max(g.box.y1, g.box.y2));
        const box = { x: x1, y: y1, w: Math.max(20, x2 - x1), h: Math.max(20, y2 - y1) };
        this.overlay.innerHTML = '';
        if (box.w < 80 || box.h < 60) {
          this.toast('Draw a larger zone (at least 80 × 60).', 'warning');
          return;
        }
        this.openModal('subnet', { mode: 'create', rect: box });
        return;
      }
      if (g.kind === 'connect') {
        const hit = document.elementFromPoint(event.clientX, event.clientY);
        const targetPort = hit && hit.closest ? hit.closest('.ns-port') : null;
        this.overlay.innerHTML = '';
        if (!targetPort) return;
        const toDeviceId = targetPort.dataset.deviceId;
        const toPortId = targetPort.dataset.portId;
        if (toDeviceId === g.from.deviceId) {
          this.toast('Choose a port on a different device.', 'warning');
          return;
        }
        const a = findDevice(this.state, g.from.deviceId);
        const b = findDevice(this.state, toDeviceId);
        const ap = a && a.ports.find((p) => p.id === g.from.portId);
        const bp = b && b.ports.find((p) => p.id === toPortId);
        if (!a || !b || !ap || !bp) return;
        const used = this.state.links.some((l) =>
          (l.a.deviceId === b.id && l.a.portId === bp.id) ||
          (l.b.deviceId === b.id && l.b.portId === bp.id));
        if (used) {
          this.toast('The destination port is already connected.', 'warning');
          return;
        }
        this.commit('Connect devices', () => {
          this.state.links.push(makeLink(a, ap, b, bp));
        });
        const link = this.state.links[this.state.links.length - 1];
        if (link) this.select('link:' + link.id);
        this.toast(`Connected ${a.name} ${ap.name} ↔ ${b.name} ${bp.name}.`);
      }
    }

    /* ---------- keyboard / wheel / drag & drop ---------- */
    onKeyDown(event) {
      const active = document.activeElement;
      const typing = active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
      if (this.modal && event.key === 'Tab') {
        const focusables = [...this.modalRoot.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter((el) => el.offsetParent !== null);
        if (focusables.length) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
        }
        return;
      }
      if (active && active.classList && active.classList.contains('ns-device') && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        const id = active.getAttribute('data-device-id');
        if (id) this.handleDeviceClick(id);
        return;
      }
      if (active && active.classList && active.classList.contains('ns-link') && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        const id = active.getAttribute('data-link-id');
        if (id) this.select('link:' + id);
        return;
      }
      if (event.key === 'Escape') {
        if (this.modal) { this.closeModal(); event.preventDefault(); return; }
        if (this.gesture) {
          const gesture = this.gesture;
          this.gesture = null;
          this.canvas.classList.remove('is-dragging', 'is-panning', 'is-connecting', 'is-duplicating', 'is-zone-moving', 'is-resizing');
          this.overlay.innerHTML = '';
          const changedTopology = ['device', 'zoneMove', 'zoneResize'].includes(gesture.kind) && (gesture.moved || gesture.duplicated);
          if (changedTopology) {
            this.state = clone(gesture.before);
            this.selection = new Set(gesture.selection || []);
            this.render();
          } else {
            this.renderCanvas();
          }
          event.preventDefault();
          return;
        }
        if (this.pingSource || this.tool === 'ping') {
          this.pingSource = null;
          this.setTool('select');
          event.preventDefault();
          return;
        }
        this.clearSelection();
        return;
      }
      if (typing) return;
      this._shiftDown = event.shiftKey;
      const mod = event.ctrlKey || event.metaKey;
      if (mod && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redo(); else this.undo();
        return;
      }
      if (mod && event.key.toLowerCase() === 'y') { event.preventDefault(); this.redo(); return; }
      if (mod && event.key.toLowerCase() === 'd') { event.preventDefault(); this.duplicateSelection(); return; }
      if (mod && event.key.toLowerCase() === 's') {
        event.preventDefault();
        this._saveNow();
        this.toast('Topology saved locally.');
        return;
      }
      if (mod) return;
      if (event.key === ' ' && !this.spaceDown) {
        this.spaceDown = true;
        this.canvas.classList.add('is-pan');
        event.preventDefault();
        return;
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        this.deleteSelection();
        return;
      }
      if (event.key === 'v' || event.key === 'V') { this.setTool('select'); return; }
      if (event.key === 'h' || event.key === 'H') { this.setTool('pan'); return; }
      if (event.key === 'z' || event.key === 'Z') { this.setTool('zone'); return; }
      if (event.key === 'f' || event.key === 'F') { this.fitView(); return; }
      if (event.key === '0') { this.fitView(); return; }
      if (event.key === '+' || event.key === '=') { this.zoomBy(1.18); return; }
      if (event.key === '-' || event.key === '_') { this.zoomBy(1 / 1.18); return; }
      if (event.key === '?' || (event.key === '/' && event.shiftKey)) { this.openModal('onboarding'); return; }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        const ids = this.selectionIds('device');
        if (!ids.length) return;
        event.preventDefault();
        const step = event.shiftKey ? 20 : 1;
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
        this.commit('Nudge devices', () => {
          ids.forEach((id) => {
            const device = findDevice(this.state, id);
            if (device) { device.x += dx; device.y += dy; }
          });
        });
      }
    }

    onKeyUp(event) {
      if (event.key === ' ') {
        this.spaceDown = false;
        if (this.tool !== 'pan') this.canvas.classList.remove('is-pan');
      }
      this._shiftDown = event.shiftKey;
    }

    onWheel(event) {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0013);
      this.zoomBy(factor, { x: event.clientX, y: event.clientY });
    }

    onDragStart(event) {
      const palette = event.target.closest('[data-palette-type]');
      if (!palette) return;
      event.dataTransfer.setData('text/plain', palette.dataset.paletteType);
      event.dataTransfer.effectAllowed = 'copy';
    }

    onDragOver(event) {
      if (!event.target.closest('.ns-canvas-shell')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }

    onDrop(event) {
      const shell = event.target.closest('.ns-canvas-shell');
      if (!shell) return;
      event.preventDefault();
      const type = event.dataTransfer.getData('text/plain');
      if (!TYPES[type]) return;
      const p = this.screenToWorld(event.clientX, event.clientY);
      this.addDevice(type, p.x, p.y);
    }

    /* ==========================================================================
       Modals
       ========================================================================== */
    openModal(kind, options = {}) {
      if (!this.modal) this._lastFocus = document.activeElement;
      this.modal = { kind, ...options };
      if (kind === 'subnet') {
        const subnets = this.state.subnets;
        let index = 10;
        let cidr = `10.0.${index}.0/24`;
        while (subnets.some((s) => IP.overlap(s.cidr, cidr))) { index += 1; cidr = `10.0.${index}.0/24`; }
        const colors = ['#3b82f6', '#22c55e', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6'];
        this.modal.draft = {
          name: `Subnet ${subnets.length + 1}`,
          cidr,
          color: colors[subnets.length % colors.length]
        };
        if (options.rect) {
          this.modal.rect = {
            x: Math.round(options.rect.x), y: Math.round(options.rect.y),
            w: Math.round(options.rect.w), h: Math.round(options.rect.h)
          };
        }
      }
      if (kind === 'rule') {
        const rule = options.ruleId ? this.state.rules.find((r) => r.id === options.ruleId) : null;
        const owner = rule ? findDevice(this.state, rule.ownerId) : findDevice(this.state, options.ownerId);
        if (!owner) {
          this.modal = null;
          this.renderModal();
          this.toast('Select a router or firewall first.', 'warning');
          return;
        }
        this.modal.ownerId = owner.id;
        this.modal.ruleId = rule ? rule.id : null;
        this.modal.draft = rule ? clone(rule) : {
          action: 'allow', src: 'any', dst: 'any', protocol: 'any', port: 'any', enabled: true, note: ''
        };
      }
      this.renderModal();
      requestAnimationFrame(() => {
        const focus = this.modalRoot.querySelector('[autofocus]') || this.modalRoot.querySelector('button, input, select');
        if (focus) focus.focus();
      });
    }

    closeModal() {
      const wasOnboarding = this.modal && this.modal.kind === 'onboarding';
      this.modal = null;
      if (this.modalRoot) this.modalRoot.innerHTML = '';
      if (wasOnboarding) {
        try { localStorage.setItem(ONBOARD_KEY, '1'); } catch { /* ignore */ }
      }
      if (this._lastFocus && this._lastFocus.isConnected) {
        try { this._lastFocus.focus(); } catch { /* element may be gone */ }
      }
      this._lastFocus = null;
    }

    requestConfirm(title, message, onConfirm, confirmLabel = 'Delete') {
      this.openModal('confirm', { title, message, onConfirm, confirmLabel });
    }

    openRuleModal(ruleId, ownerId) {
      this.openModal('rule', { ruleId: ruleId || null, ownerId: ownerId || null });
    }

    renderModal() {
      if (!this.modalRoot) return;
      if (!this.modal) { this.modalRoot.innerHTML = ''; return; }
      const m = this.modal;
      if (m.kind === 'confirm') {
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal narrow" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon" style="background:var(--ns-bad-soft);color:var(--ns-bad)">${svgIcon('warning', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">${esc(m.title)}</h2><p>This action can be undone with Ctrl+Z.</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <div class="ns-modal-body"><p style="margin:0;font-size:11.5px;color:var(--ns-muted);line-height:1.55">${esc(m.message)}</p></div>
            <div class="ns-modal-foot">
              <button class="ns-btn ghost" data-act="close-modal">Cancel</button>
              <button class="ns-btn danger" data-act="confirm-yes" autofocus>${esc(m.confirmLabel || 'Confirm')}</button>
            </div>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'templates') {
        const cards = Object.entries(TEMPLATE_SPECS).map(([key, spec]) => `<button class="ns-template-card" data-act="apply-template" data-template="${key}">
          <span class="ns-template-thumb">${this._templateThumb(key)}</span>
          <strong>${esc(spec.name)}</strong><span>${esc(spec.desc)}</span>
        </button>`).join('');
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal wide" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon">${svgIcon('template', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">Starter templates</h2><p>One click loads a complete, editable topology.</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <div class="ns-modal-body">
              <div class="ns-template-grid">${cards}</div>
              <div class="ns-modal-hint">Loading a template replaces the current topology. Auto-save keeps the previous version in undo history only for this session.</div>
            </div>
            <div class="ns-modal-foot">
              <button class="ns-btn ghost" data-act="start-empty">${svgIcon('plus', 14)} Start empty</button>
              <button class="ns-btn ghost" data-act="close-modal">Cancel</button>
            </div>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'subnet') {
        const d = m.draft;
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon">${svgIcon('zone', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">Create subnet zone</h2><p>Devices dropped inside receive an address automatically.</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <form data-modal-form="subnet" novalidate>
              <div class="ns-modal-body">
                <div class="ns-modal-grid">
                  <div class="ns-field span-2"><label for="ns-subnet-modal-name">Name</label>
                    <input class="ns-input" id="ns-subnet-modal-name" name="name" value="${esc(d.name)}" maxlength="60" autofocus /></div>
                  <div class="ns-field span-2"><label for="ns-subnet-modal-cidr">CIDR</label>
                    <input class="ns-input mono" id="ns-subnet-modal-cidr" name="cidr" value="${esc(d.cidr)}" placeholder="192.168.10.0/24" spellcheck="false" />
                    <span class="ns-field-hint">Network address / prefix length, e.g. <b>192.168.10.0/24</b>.</span></div>
                  <div class="ns-field span-2"><label>Colour</label>
                    <div class="ns-color-field"><input type="color" name="color" value="${esc(d.color)}" aria-label="Zone colour" /><input class="ns-input mono" name="colorText" value="${esc(d.color)}" /></div>
                  </div>
                </div>
                <div id="ns-subnet-preview" class="ns-modal-hint">${this._subnetPreview(d.cidr)}</div>
                <div class="ns-modal-error" id="ns-subnet-error"></div>
              </div>
              <div class="ns-modal-foot">
                <button type="button" class="ns-btn ghost" data-act="close-modal">Cancel</button>
                <button type="submit" class="ns-btn primary">${svgIcon('plus', 14)} Create subnet</button>
              </div>
            </form>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'vlans') {
        const rows = this.state.vlans.map((v) => {
          const count = this.state.devices.filter((d) => d.vlan === v.id).length;
          return `<div class="ns-vlan-row">
            <span class="ns-chip-dot" style="background:${esc(v.color)}"></span>
            <span class="ns-vlan-id">#${v.id}</span>
            <input class="ns-input" data-vlan-field="name" data-vlan-id="${v.id}" value="${esc(v.name)}" aria-label="VLAN ${v.id} name" maxlength="48" />
            <input type="color" data-vlan-field="color" data-vlan-id="${v.id}" value="${esc(v.color)}" aria-label="VLAN ${v.id} colour" style="width:34px;height:26px;border:1px solid var(--ns-border);border-radius:6px;background:var(--ns-input);padding:2px" />
            <button class="ns-btn sm icon-only danger" data-act="delete-vlan" data-vlan-id="${v.id}" ${v.id === 1 ? 'disabled title="Default VLAN cannot be deleted"' : 'title="Delete VLAN"'} aria-label="Delete VLAN ${v.id}">${svgIcon('trash', 12)}</button>
            <span class="ns-field-hint" style="grid-column:1/-1;margin-top:-2px">${count} device${count === 1 ? '' : 's'} use this VLAN</span>
          </div>`;
        }).join('');
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon">${svgIcon('vlan', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">VLANs</h2><p>Define segments once, then assign them to devices and switch ports.</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <div class="ns-modal-body">
              <div class="ns-vlan-list">${rows}</div>
              <form data-modal-form="vlan">
                <div class="ns-section-label">Add a VLAN</div>
                <div class="ns-modal-grid">
                  <div class="ns-field"><label for="ns-vlan-id">VLAN ID</label>
                    <input class="ns-input mono" id="ns-vlan-id" name="id" type="number" min="2" max="4094" placeholder="30" required /></div>
                  <div class="ns-field"><label for="ns-vlan-name">Name</label>
                    <input class="ns-input" id="ns-vlan-name" name="name" maxlength="48" placeholder="IoT" required /></div>
                  <div class="ns-field span-2"><label>Colour</label>
                    <div class="ns-color-field"><input type="color" name="color" value="#0ea5e9" aria-label="VLAN colour" /><input class="ns-input mono" name="colorText" value="#0ea5e9" /></div></div>
                </div>
                <div class="ns-modal-error" id="ns-vlan-error"></div>
                <div style="margin-top:12px"><button class="ns-btn primary" type="submit">${svgIcon('plus', 14)} Add VLAN</button></div>
              </form>
            </div>
            <div class="ns-modal-foot"><button class="ns-btn ghost" data-act="close-modal">Done</button></div>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'rule') {
        const d = m.draft;
        const device = findDevice(this.state, m.ownerId);
        const options = this._selectorOptions(d.src);
        const dstOptions = this._selectorOptions(d.dst);
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal wide" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon" style="color:var(--ns-warn)">${svgIcon('lock', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">${m.ruleId ? 'Edit ACL rule' : 'Add ACL rule'}</h2><p>${esc(device ? device.name : 'Device')} · evaluated top-down</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <form data-modal-form="rule" novalidate>
              <div class="ns-modal-body">
                <div class="ns-rule-builder">
                  <div class="ns-modal-grid">
                    <div class="ns-field"><label for="ns-rule-action">Action</label>
                      <select class="ns-select" id="ns-rule-action" name="action">
                        <option value="allow" ${d.action === 'allow' ? 'selected' : ''}>Allow</option>
                        <option value="deny" ${d.action === 'deny' ? 'selected' : ''}>Deny</option>
                      </select></div>
                    <div class="ns-field"><label for="ns-rule-protocol">Protocol</label>
                      <select class="ns-select" id="ns-rule-protocol" name="protocol">
                        <option value="any" ${d.protocol === 'any' ? 'selected' : ''}>Any</option>
                        <option value="tcp" ${d.protocol === 'tcp' ? 'selected' : ''}>TCP</option>
                        <option value="udp" ${d.protocol === 'udp' ? 'selected' : ''}>UDP</option>
                        <option value="icmp" ${d.protocol === 'icmp' ? 'selected' : ''}>ICMP</option>
                      </select></div>
                    <div class="ns-field"><label for="ns-rule-src">Source</label>
                      <select class="ns-select" id="ns-rule-src" name="src">${options}</select>
                      <input class="ns-input mono" name="srcCustom" placeholder="or 10.0.0.0/8" spellcheck="false" /></div>
                    <div class="ns-field"><label for="ns-rule-dst">Destination</label>
                      <select class="ns-select" id="ns-rule-dst" name="dst">${dstOptions}</select>
                      <input class="ns-input mono" name="dstCustom" placeholder="or 172.16.0.0/12" spellcheck="false" /></div>
                    <div class="ns-field"><label for="ns-rule-port">Port <span class="opt">(TCP/UDP)</span></label>
                      <input class="ns-input mono" id="ns-rule-port" name="port" value="${esc(d.port == null ? 'any' : d.port)}" placeholder="any or 443" ${d.protocol === 'tcp' || d.protocol === 'udp' ? '' : 'disabled'} /></div>
                    <div class="ns-field"><label for="ns-rule-note">Note <span class="opt">(optional)</span></label>
                      <input class="ns-input" id="ns-rule-note" name="note" value="${esc(d.note || '')}" maxlength="100" placeholder="Why this rule exists" /></div>
                    <div class="ns-field span-2"><label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" name="enabled" ${d.enabled !== false ? 'checked' : ''} /> Rule enabled</label></div>
                  </div>
                  <div class="ns-callout"><b>Evaluation:</b> the first matching rule wins. If nothing matches, ${device && device.defaultDeny ? 'default-deny blocks the traffic.' : 'traffic is allowed by default.'}</div>
                </div>
                <div class="ns-modal-error" id="ns-rule-error"></div>
              </div>
              <div class="ns-modal-foot">
                ${m.ruleId ? `<button type="button" class="ns-btn danger" style="margin-right:auto" data-act="delete-rule" data-rule-id="${m.ruleId}">${svgIcon('trash', 14)} Delete rule</button>` : ''}
                <button type="button" class="ns-btn ghost" data-act="close-modal">Cancel</button>
                <button type="submit" class="ns-btn primary">${svgIcon('check', 14)} Save rule</button>
              </div>
            </form>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'checks') {
        const issues = this.issues.length ? this.issues.map((i) => `<div class="ns-check-item ${i.level}">${svgIcon(i.level === 'error' ? 'warning' : 'help')}<span>${esc(i.text)}</span></div>`).join('') : `<div class="ns-check-item ok">${svgIcon('check')}<span><b>No problems detected.</b> This topology passes the built-in consistency checks.</span></div>`;
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon" style="${this.issues.some((i) => i.level === 'error') ? 'background:var(--ns-bad-soft);color:var(--ns-bad)' : 'background:var(--ns-good-soft);color:var(--ns-good)'}">${svgIcon(this.issues.length ? 'warning' : 'check', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">Topology checks</h2><p>${this.issues.length ? this.issues.length + ' finding(s)' : 'All clear'}</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <div class="ns-modal-body"><div class="ns-checks-list">${issues}</div></div>
            <div class="ns-modal-foot"><button class="ns-btn ghost" data-act="close-modal">Close</button></div>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'export') {
        const projects = this._readProjects();
        const autoEntry = this._getAutoSaveEntry();
        const recentRows = [];
        if (autoEntry) {
          recentRows.push(`<div class="ns-recent-row is-auto">
            <span class="ns-recent-icon">${svgIcon('bolt', 15)}</span>
            <span class="ns-recent-copy"><strong>Auto-saved draft</strong><span>${esc(projectSummary(autoEntry.state))} · ${esc(relativeTime(autoEntry.savedAt))}</span></span>
            <span class="ns-recent-badge">Auto</span>
            <span class="ns-recent-actions"><button class="ns-btn ghost" data-act="load-autosave">Restore</button></span>
          </div>`);
        }
        projects.forEach((project) => {
          recentRows.push(`<div class="ns-recent-row">
            <span class="ns-recent-icon">${svgIcon('save', 15)}</span>
            <span class="ns-recent-copy"><strong>${esc(project.name)}</strong><span>${esc(projectSummary(project.state))} · ${esc(relativeTime(project.savedAt))}</span></span>
            <span class="ns-recent-actions">
              <button class="ns-btn ghost" data-act="load-project" data-project-id="${esc(project.id)}">Load</button>
              <button class="ns-btn sm icon-only danger" data-act="delete-project" data-project-id="${esc(project.id)}" title="Delete saved project" aria-label="Delete ${esc(project.name)}">${svgIcon('trash', 12)}</button>
            </span>
          </div>`);
        });
        const recentHtml = recentRows.length
          ? `<div class="ns-recent-list">${recentRows.join('')}</div>`
          : `<div class="ns-recent-empty">${svgIcon('save', 14)}<span>No recent projects yet. Save this topology locally and it will appear here.</span></div>`;
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal wide" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-head">
              <span class="ns-entity-icon">${svgIcon('export', 18)}</span>
              <div class="ns-modal-title"><h2 id="ns-modal-title">Import / export</h2><p>Save a full topology locally, or export a portable copy.</p></div>
              <button class="ns-modal-close" data-act="close-modal" aria-label="Close">${svgIcon('x', 15)}</button>
            </div>
            <div class="ns-modal-body">
              <div class="ns-save-local">
                <span class="ns-save-icon">${svgIcon('save', 18)}</span>
                <span class="ns-save-copy"><strong>Save locally</strong><span>Keep the full topology — devices, links, subnets, VLANs and rules.</span></span>
                <form class="ns-save-form" data-modal-form="save-project">
                  <input class="ns-input" name="name" maxlength="64" placeholder="Project name" aria-label="Project name" autofocus />
                  <button class="ns-btn primary" type="submit">${svgIcon('save', 14)} Save</button>
                </form>
              </div>
              <div class="ns-export-grid">
                <button class="ns-export-card" data-act="export-json">${svgIcon('save')}<span><strong>Topology JSON</strong><span>Editable full state — devices, links, subnets, VLANs and rules.</span></span></button>
                <button class="ns-export-card" data-act="export-svg">${svgIcon('layers')}<span><strong>SVG diagram</strong><span>Vector canvas export, perfect for documentation.</span></span></button>
                <button class="ns-export-card" data-act="export-png">${svgIcon('grid')}<span><strong>PNG image</strong><span>2× raster export with the current theme colours.</span></span></button>
                <button class="ns-export-card" data-act="import-json">${svgIcon('import')}<span><strong>Import JSON</strong><span>Load a previously exported topology file.</span></span></button>
              </div>
              <input id="ns-import-file" type="file" accept=".json,application/json" hidden />
              <div class="ns-recent">
                <div class="ns-recent-head"><h3>Recent</h3><span>Stored in this browser</span></div>
                ${recentHtml}
              </div>
              <div class="ns-modal-hint">Saved projects live only in this browser. Saving with an existing name updates that project. Nothing leaves your device unless you export a file.</div>
            </div>
            <div class="ns-modal-foot"><button class="ns-btn ghost" data-act="close-modal">Close</button></div>
          </div>
        </div>`;
        return;
      }
      if (m.kind === 'onboarding') {
        this.modalRoot.innerHTML = `<div class="ns-modal-layer">
          <div class="ns-modal-backdrop" data-act="modal-backdrop"></div>
          <div class="ns-modal" role="dialog" aria-modal="true" aria-labelledby="ns-modal-title">
            <div class="ns-modal-body">
              <div class="ns-onboard">
                <div class="ns-onboard-badge">${svgIcon('layers', 29)}</div>
                <h2 id="ns-modal-title">Welcome to NetLab</h2>
                <p>A visual sandbox for learning how devices, subnets, VLANs and firewall rules fit together. No networking degree required.</p>
                <div class="ns-onboard-steps">
                  <div class="ns-onboard-step">${svgIcon('cursor')}<strong>1 · Place</strong><span>Drag devices from the palette onto the canvas.</span></div>
                  <div class="ns-onboard-step">${svgIcon('link')}<strong>2 · Connect</strong><span>Drag from a port dot to another port.</span></div>
                  <div class="ns-onboard-step">${svgIcon('ping')}<strong>3 · Test</strong><span>Ping two devices and follow the packet.</span></div>
                </div>
                <div class="ns-onboard-actions">
                  <button class="ns-btn primary" data-act="dismiss-onboard">${svgIcon('check', 14)} Start exploring</button>
                  <button class="ns-btn ghost" data-act="start-empty">${svgIcon('plus', 14)} Start empty</button>
                </div>
                <div class="ns-modal-hint" style="margin-top:14px">Tip: press <kbd>?</kbd> any time to reopen this guide.</div>
              </div>
            </div>
          </div>
        </div>`;
        return;
      }
      this.modalRoot.innerHTML = '';
    }

    _templateThumb(key) {
      if (key === 'home') return `<svg viewBox="0 0 70 34" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="6" width="16" height="9" rx="2"/><rect x="28" y="4" width="16" height="12" rx="2"/><rect x="52" y="11" width="16" height="9" rx="2"/><path d="M18 10h10M44 10h8M35 16v8M18 20h34"/></svg>`;
      if (key === 'office') return `<svg viewBox="0 0 70 34" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="4" width="15" height="8" rx="2"/><rect x="1" y="21" width="15" height="8" rx="2"/><rect x="27" y="9" width="17" height="16" rx="2"/><rect x="54" y="11" width="15" height="10" rx="2"/><path d="M16 8h11M16 25h11M44 17h10"/></svg>`;
      return `<svg viewBox="0 0 70 34" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="3" width="15" height="8" rx="2"/><rect x="1" y="22" width="15" height="8" rx="2"/><rect x="27" y="12" width="17" height="11" rx="2"/><rect x="54" y="3" width="15" height="8" rx="2"/><path d="M16 7h11M16 26h11M44 17h10M44 17h3"/></svg>`;
    }

    _selectorOptions(selected) {
      let options = `<option value="any" ${selected === 'any' ? 'selected' : ''}>Any</option>`;
      options += this.state.subnets.map((s) => `<option value="subnet:${s.id}" ${selected === 'subnet:' + s.id ? 'selected' : ''}>Subnet · ${esc(s.name)} (${esc(s.cidr)})</option>`).join('');
      options += this.state.vlans.map((v) => `<option value="vlan:${v.id}" ${selected === 'vlan:' + v.id ? 'selected' : ''}>VLAN ${v.id} · ${esc(v.name)}</option>`).join('');
      options += this.state.devices.filter((d) => IP.parse(d.ip) != null).map((d) => `<option value="device:${d.id}" ${selected === 'device:' + d.id ? 'selected' : ''}>Device · ${esc(d.name)} (${esc(d.ip)})</option>`).join('');
      if (selected && selected.startsWith('ip:')) {
        options += `<option value="${esc(selected)}" selected>CIDR · ${esc(selected.slice(3))}</option>`;
      }
      return options;
    }

    _subnetPreview(cidr) {
      const parsed = IP.parseCidr(cidr);
      if (!parsed) return `<span style="color:var(--ns-bad)">Enter a valid IPv4 CIDR to see its range.</span>`;
      const overlaps = this.state.subnets.filter((s) => IP.overlap(s.cidr, parsed));
      return `<div class="ns-calc" style="margin-top:10px">
        <div class="ns-calc-row"><span>Network</span><b>${esc(parsed.cidr)}</b></div>
        <div class="ns-calc-row"><span>Mask</span><b>${esc(parsed.maskText)}</b></div>
        <div class="ns-calc-row"><span>Usable range</span><b>${esc(parsed.usable[0] + ' – ' + parsed.usable[1])}</b></div>
        <div class="ns-calc-row"><span>Usable hosts</span><b>${parsed.hostCount.toLocaleString()}</b></div>
      </div>${overlaps.length ? `<div class="ns-warning" style="margin-top:8px">${svgIcon('warning')}<span>Overlaps ${overlaps.map((s) => esc(s.name)).join(', ')}. You can still create it; the overlap is flagged inline.</span></div>` : ''}${parsed.normalized ? `<div class="ns-warning" style="margin-top:8px">${svgIcon('warning')}<span>Network address normalised to ${esc(parsed.cidr)}.</span></div>` : ''}`;
    }

    updateSubnetCalcPreview() {
      const preview = this.modalRoot.querySelector('#ns-subnet-preview');
      const input = this.modalRoot.querySelector('#ns-subnet-modal-cidr');
      if (!preview || !input) return;
      preview.innerHTML = this._subnetPreview(input.value);
    }

    updateSubnetColor(value) {
      const color = this.modalRoot.querySelector('input[name="color"]');
      const text = this.modalRoot.querySelector('input[name="colorText"]');
      if (color) color.value = value;
      if (text) text.value = value;
    }

    submitSubnetModal(form) {
      const data = new FormData(form);
      let cidr = String(data.get('cidr') || '').trim();
      let name = String(data.get('name') || '').trim() || 'Subnet';
      let color = String(data.get('color') || data.get('colorText') || '').trim();
      const parsed = IP.parseCidr(cidr);
      const errorEl = this.modalRoot.querySelector('#ns-subnet-error');
      if (!parsed) {
        if (errorEl) { errorEl.textContent = 'That CIDR is not valid. Use network/prefix, for example 192.168.10.0/24.'; errorEl.classList.add('show'); }
        return;
      }
      cidr = parsed.cidr;
      if (!/^#[0-9a-f]{6}$/i.test(color)) color = '#3b82f6';
      const rect = this.modal.rect || { x: 80, y: 80, w: 420, h: 280 };
      const id = uid('sub');
      this.commit('Create subnet', () => {
        this.state.subnets.push({ id, name: name.slice(0, 60), cidr, color, ...rect });
        this.state.devices.forEach((d) => {
          const cx = d.x + NODE_W / 2;
          const cy = d.y + NODE_H / 2;
          if (cx >= rect.x && cx <= rect.x + rect.w && cy >= rect.y && cy <= rect.y + rect.h) {
            d.subnetId = id;
            if (TYPES[d.type].needsIp && (d.autoIp || !d.ip)) this._assignAutoIp(d, this.state.subnets[this.state.subnets.length - 1]);
          }
        });
        this._syncZoneGateway(id);
      });
      this.tool = 'select';
      this.closeModal();
      this.selection = new Set(['subnet:' + id]);
      this.render();
      this.toast(`Subnet ${cidr} created.`);
    }

    submitRuleModal(form) {
      const data = new FormData(form);
      const m = this.modal;
      if (!m) return;
      const owner = findDevice(this.state, m.ownerId);
      if (!owner) return;
      const protocol = String(data.get('protocol') || 'any');
      let src = String(data.get('src') || 'any');
      let dst = String(data.get('dst') || 'any');
      const srcCustom = String(data.get('srcCustom') || '').trim();
      const dstCustom = String(data.get('dstCustom') || '').trim();
      const errorEl = this.modalRoot.querySelector('#ns-rule-error');
      const showError = (message) => { if (errorEl) { errorEl.textContent = message; errorEl.classList.add('show'); } };
      if (srcCustom) {
        if (!IP.parseCidr(srcCustom)) return showError('The custom source CIDR is invalid.');
        src = 'ip:' + IP.parseCidr(srcCustom).cidr;
      }
      if (dstCustom) {
        if (!IP.parseCidr(dstCustom)) return showError('The custom destination CIDR is invalid.');
        dst = 'ip:' + IP.parseCidr(dstCustom).cidr;
      }
      let port = String(data.get('port') || 'any').trim() || 'any';
      if (protocol === 'tcp' || protocol === 'udp') {
        if (port !== 'any' && (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)) {
          return showError('Port must be “any” or a number from 1 to 65535.');
        }
      } else {
        port = 'any';
      }
      const rule = {
        id: m.ruleId || uid('rule'),
        ownerId: owner.id,
        action: data.get('action') === 'allow' ? 'allow' : 'deny',
        src, dst, protocol, port,
        enabled: data.get('enabled') === 'on',
        note: String(data.get('note') || '').slice(0, 100)
      };
      this.commit(m.ruleId ? 'Edit ACL rule' : 'Add ACL rule', () => {
        if (m.ruleId) {
          const index = this.state.rules.findIndex((r) => r.id === m.ruleId);
          if (index >= 0) this.state.rules[index] = rule;
        } else {
          this.state.rules.push(rule);
        }
      });
      this.closeModal();
      this.toast(m.ruleId ? 'ACL rule updated.' : 'ACL rule added.');
    }

    submitVlanModal(form) {
      const data = new FormData(form);
      const id = parseInt(data.get('id'), 10);
      const name = String(data.get('name') || '').trim();
      let color = String(data.get('color') || data.get('colorText') || '').trim();
      const errorEl = this.modalRoot.querySelector('#ns-vlan-error');
      const showError = (message) => { if (errorEl) { errorEl.textContent = message; errorEl.classList.add('show'); } };
      if (!Number.isInteger(id) || id < 1 || id > 4094) return showError('VLAN ID must be between 1 and 4094.');
      if (this.state.vlans.some((v) => v.id === id)) return showError(`VLAN ${id} already exists.`);
      if (!name) return showError('Give the VLAN a name.');
      if (!/^#[0-9a-f]{6}$/i.test(color)) color = '#0ea5e9';
      this.commit('Add VLAN', () => {
        this.state.vlans.push({ id, name: name.slice(0, 48), color });
      });
      this.renderModal();
      this.toast(`VLAN ${id} added.`);
    }

    updateVlanField(el) {
      const id = Number(el.dataset.vlanId);
      const vlan = this.state.vlans.find((v) => v.id === id);
      if (!vlan) return;
      if (el.dataset.vlanField === 'name') {
        const name = String(el.value || '').trim().slice(0, 48) || `VLAN ${id}`;
        this.commit('Rename VLAN', () => { vlan.name = name; });
      } else if (el.dataset.vlanField === 'color') {
        let color = String(el.value || '').trim();
        if (/^[0-9a-f]{6}$/i.test(color)) color = '#' + color;
        if (/^#[0-9a-f]{6}$/i.test(color)) {
          this.commit('Change VLAN colour', () => { vlan.color = color; });
          const row = el.closest('.ns-vlan-row');
          const dot = row && row.querySelector('.ns-chip-dot');
          if (dot) dot.style.background = color;
        }
      }
    }

    deleteVlan(id) {
      if (id === 1) { this.toast('VLAN 1 is the default and cannot be deleted.', 'warning'); return; }
      const vlan = this.state.vlans.find((v) => v.id === id);
      if (!vlan) return;
      this.requestConfirm('Delete VLAN?', `VLAN ${id} (${vlan.name}) will be removed. Devices and switch ports using it move back to VLAN 1; rules that target it are removed.`, () => {
        this.commit('Delete VLAN', () => {
          this.state.vlans = this.state.vlans.filter((v) => v.id !== id);
          this.state.devices.forEach((d) => {
            if (d.vlan === id) d.vlan = 1;
            d.ports.forEach((p) => { if (p.vlan === id) p.vlan = 1; });
          });
          this.state.rules = this.state.rules.filter((r) => r.src !== `vlan:${id}` && r.dst !== `vlan:${id}`);
        });
        this.openModal('vlans');
        this.toast(`VLAN ${id} deleted.`);
      });
    }

    deleteRule(ruleId) {
      const rule = this.state.rules.find((r) => r.id === ruleId);
      if (!rule) return;
      this.requestConfirm('Delete ACL rule?', 'The rule will stop being evaluated immediately. You can undo this.', () => {
        this.commit('Delete ACL rule', () => {
          this.state.rules = this.state.rules.filter((r) => r.id !== ruleId);
        });
        this.toast('ACL rule deleted.');
      });
    }

    moveRule(ruleId, direction) {
      const rule = this.state.rules.find((r) => r.id === ruleId);
      if (!rule) return;
      const owned = this.state.rules.filter((r) => r.ownerId === rule.ownerId);
      const localIndex = owned.findIndex((r) => r.id === ruleId);
      const target = owned[localIndex + direction];
      if (!target) return;
      this.commit('Reorder ACL rules', () => {
        const i = this.state.rules.findIndex((r) => r.id === rule.id);
        const j = this.state.rules.findIndex((r) => r.id === target.id);
        [this.state.rules[i], this.state.rules[j]] = [this.state.rules[j], this.state.rules[i]];
      });
    }

    /* ==========================================================================
       Templates, import/export, toasts
       ========================================================================== */
    applyTemplate(name, options = {}) {
      const apply = () => {
        this.state = templateState(name);
        this.selection.clear();
        this.pingSource = null;
        this.lastResult = null;
        this.simPath = [];
        this.logs = [];
        this._stopAnimation();
        this._pushHistory(null, `Template: ${name}`);
        this.tool = 'select';
        this.consoleCollapsed = true;
        this.render();
        this.closeModal();
        requestAnimationFrame(() => this.fitView(false));
        try { localStorage.setItem(ONBOARD_KEY, '1'); } catch { /* ignore */ }
        this.toast(name === 'empty' ? 'Blank canvas ready.' : `${TEMPLATE_SPECS[name]?.name || 'Template'} loaded.`);
      };
      const hasContent = this.state.devices.length > 0 || this.state.subnets.length > 0;
      if (hasContent && !options.force) {
        this.closeModal();
        this.requestConfirm('Load this template?', 'The current topology will be replaced. You can undo the change once.', apply, 'Load template');
      } else {
        apply();
      }
    }

    dismissOnboarding() {
      try { localStorage.setItem(ONBOARD_KEY, '1'); } catch { /* ignore */ }
      this.closeModal();
      this.toast('Tip: press ? to reopen the guide.');
    }

    setStateData(raw, message = 'Topology imported.') {
      const normalized = normalizeState(raw);
      if (!normalized) {
        this.toast('That JSON is not a valid topology.', 'error');
        return false;
      }
      this.state = normalized;
      this.selection.clear();
      this.pingSource = null;
      this.lastResult = null;
      this.simPath = [];
      this.logs = [];
      this._stopAnimation();
      this._pushHistory(null, 'Imported topology');
      this.render();
      this.closeModal();
      requestAnimationFrame(() => this.fitView(false));
      this.toast(message);
      return true;
    }

    getStateData() {
      return clone(this.state);
    }

    exportJSON() {
      const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
      const stamp = new Date().toISOString().slice(0, 10);
      this.downloadBlob(blob, `netlab-topology-${stamp}.json`);
      this.toast('Topology JSON exported.');
    }

    readImportFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onerror = () => this.toast('Could not read that file.', 'error');
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!this.setStateData(parsed)) {
            const input = this.modalRoot.querySelector('#ns-import-file');
            if (input) input.value = '';
          }
        } catch {
          this.toast('That file is not valid JSON.', 'error');
        }
      };
      reader.readAsText(file);
    }

    downloadBlob(blob, filename) {
      try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        this.toast('Download failed in this browser.', 'error');
      }
    }

    exportSVG() {
      try {
        const { svg, width, height } = this.buildExportSVG();
        this.downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `netlab-diagram-${new Date().toISOString().slice(0, 10)}.svg`);
        this.toast(`SVG diagram exported (${Math.round(width)} × ${Math.round(height)}).`);
        void height;
      } catch (error) {
        this.toast('Could not export the SVG.', 'error');
      }
    }

    exportPNG() {
      try {
        const { svg, width, height } = this.buildExportSVG();
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          try {
            const scale = 2;
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('no canvas');
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(url);
            canvas.toBlob((png) => {
              if (png) this.downloadBlob(png, `netlab-diagram-${new Date().toISOString().slice(0, 10)}.png`);
              else this.toast('PNG encoding failed.', 'error');
            }, 'image/png');
          } catch {
            URL.revokeObjectURL(url);
            this.toast('PNG export failed.', 'error');
          }
        };
        img.onerror = () => { URL.revokeObjectURL(url); this.toast('PNG export failed.', 'error'); };
        img.src = url;
        this.toast('Rendering PNG…');
      } catch {
        this.toast('Could not export the PNG.', 'error');
      }
    }

    buildExportSVG() {
      const cs = getComputedStyle(this.root);
      const cssVar = (name, fallback) => (cs.getPropertyValue(name).trim() || fallback);
      const colors = {
        bg: cssVar('--ns-bg', '#f3f6fb'),
        surface: cssVar('--ns-surface', '#ffffff'),
        surface2: cssVar('--ns-surface-2', '#f8fafc'),
        border: cssVar('--ns-border', '#dce5f0'),
        borderStrong: cssVar('--ns-border-strong', '#c4d2e3'),
        text: cssVar('--ns-text', '#0f1b2d'),
        muted: cssVar('--ns-muted', '#64748b'),
        faint: cssVar('--ns-faint', '#94a3b8'),
        bad: cssVar('--ns-bad', '#dc2626'),
        badSoft: cssVar('--ns-bad-soft', '#fee2e2')
      };
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      this.state.subnets.forEach((s) => {
        minX = Math.min(minX, s.x); minY = Math.min(minY, s.y);
        maxX = Math.max(maxX, s.x + s.w); maxY = Math.max(maxY, s.y + s.h);
      });
      this.state.devices.forEach((d) => {
        minX = Math.min(minX, d.x); minY = Math.min(minY, d.y);
        maxX = Math.max(maxX, d.x + NODE_W); maxY = Math.max(maxY, d.y + NODE_H);
      });
      if (!Number.isFinite(minX)) { minX = 0; minY = 0; maxX = 640; maxY = 420; }
      const pad = 48;
      minX -= pad; minY -= pad; maxX += pad; maxY += pad;
      const width = Math.max(320, Math.ceil(maxX - minX));
      const height = Math.max(220, Math.ceil(maxY - minY));
      const cloneWorld = this.world.cloneNode(true);
      cloneWorld.removeAttribute('transform');
      cloneWorld.querySelectorAll('[tabindex]').forEach((el) => el.removeAttribute('tabindex'));
      cloneWorld.querySelectorAll('.ns-zone-handles').forEach((el) => el.remove());
      cloneWorld.querySelectorAll('.is-selected, .is-source, .is-target').forEach((el) => el.classList.remove('is-selected', 'is-source', 'is-target'));
      let markup = new XMLSerializer().serializeToString(cloneWorld);
      const replacements = {
        '--ns-bg': colors.bg, '--ns-surface': colors.surface, '--ns-surface-2': colors.surface2,
        '--ns-surface-3': colors.surface2, '--ns-border': colors.border,
        '--ns-border-strong': colors.borderStrong, '--ns-text': colors.text,
        '--ns-muted': colors.muted, '--ns-faint': colors.faint,
        '--ns-bad': colors.bad, '--ns-bad-soft': colors.badSoft,
        '--ns-good': '#059669', '--ns-good-soft': '#dcfce7',
        '--ns-warn': '#d97706', '--ns-warn-soft': '#fef3c7',
        '--ns-accent': '#2563eb', '--ns-accent-soft': '#e4efff'
      };
      Object.entries(replacements).forEach(([variable, value]) => {
        markup = markup.split(`var(${variable})`).join(value);
      });
      const style = `
        .ns-device-body{fill:${colors.surface};stroke:${colors.borderStrong};stroke-width:1.2}
        .ns-device-name{fill:${colors.text};font-size:12.5px;font-weight:650}
        .ns-device-kind{fill:${colors.faint};font-size:9.5px}
        .ns-device-ip{fill:${colors.muted};font-size:10px;font-family:ui-monospace,Consolas,monospace}
        .ns-device-badge rect{fill:${colors.surface2};stroke:${colors.border}}
        .ns-device-badge text{fill:${colors.muted};font-size:8.5px;font-weight:650}
        .ns-device-off rect{fill:${colors.badSoft};stroke:${colors.bad}}
        .ns-device-off text{fill:${colors.bad};font-size:8px;font-weight:800}
        .ns-port-label rect{fill:${colors.surface};stroke:${colors.border}}
        .ns-port-label text{fill:${colors.muted};font-size:8.5px;font-family:ui-monospace,Consolas,monospace}
        .ns-zone-title{font-size:12px;font-weight:650}
        .ns-zone-sub{font-size:9.5px;font-family:ui-monospace,Consolas,monospace}
        .ns-link-hit{fill:none;stroke:transparent;stroke-width:0}
        text{font-family:ui-sans-serif,system-ui,"Segoe UI",Arial,sans-serif}
      `;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}">
        <title>NetLab network topology</title>
        <style>${style}</style>
        <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${colors.bg}"/>
        ${markup}
      </svg>`;
      return { svg, width, height };
    }

    toast(message, type = 'info') {
      if (!this.toasts || this.destroyed) return;
      const el = document.createElement('div');
      el.className = 'ns-toast';
      el.setAttribute('role', type === 'error' ? 'alert' : 'status');
      const icon = type === 'success' ? 'check' : type === 'error' || type === 'warning' ? 'warning' : 'help';
      el.innerHTML = `${svgIcon(icon, 14)}<span></span>`;
      el.querySelector('span').textContent = String(message);
      this.toasts.appendChild(el);
      while (this.toasts.children.length > 3) this.toasts.removeChild(this.toasts.firstChild);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(4px)';
        setTimeout(() => el.remove(), 220);
      }, type === 'error' ? 4200 : 3000);
    }
  }

  /* ==========================================================================
     12. Public plugin API + automatic stylesheet
     ========================================================================== */
  const STYLE_ID = 'netlab-plugin-styles-v1';
  let activeApp = null;
  let pendingState = null;

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function removeStyles() {
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
  }

  window.NetSimPlugin = {
    version: '1.0.0',
    mount(element) {
      if (!element || !(element instanceof Element)) throw new Error('NetSimPlugin.mount(el): a container element is required.');
      ensureStyles();
      if (activeApp) {
        activeApp.destroy();
        activeApp = null;
      }
      activeApp = new NetLabApp(element);
      if (pendingState != null) {
        const queued = pendingState;
        pendingState = null;
        activeApp.setStateData(queued);
      }
      return activeApp;
    },
    getState() {
      return activeApp ? activeApp.getStateData() : null;
    },
    setState(json) {
      if (!activeApp) {
        pendingState = json;
        const normalized = normalizeState(json);
        return normalized != null;
      }
      return activeApp.setStateData(json);
    },
    loadTemplate(name) {
      if (!activeApp) return false;
      activeApp.applyTemplate(name, { force: true });
      return true;
    },
    ping(sourceId, destinationId, options = {}) {
      if (!activeApp) return false;
      activeApp.testMode = options.protocol === 'tcp' ? 'port' : 'ping';
      if (options.port) activeApp.testPort = Number(options.port) || 443;
      activeApp.runTest(sourceId, destinationId);
      return true;
    },
    destroy() {
      if (activeApp) {
        activeApp.destroy();
        activeApp = null;
      }
      pendingState = null;
      removeStyles();
    }
  };

  // Non-enumerable internals keep the public API small while making the pure
  // model testable from Node or the harness console.
  Object.defineProperty(window.NetSimPlugin, '_internal', {
    enumerable: false,
    value: {
      IP, simulate, normalizeState, collectIssues, templateState,
      templates: Object.keys(TEMPLATE_SPECS), typeDefs: TYPES
    }
  });

  /* ==========================================================================
     13. DeepSeek Harness Client plugin registration
     ========================================================================== */
  window.__ModuleLoader__.load({
    id: '@local/net-simulator',
    factory(require) {
      const React = require('react');
      const h = React.createElement;

      function NetLabPanel() {
        const hostRef = React.useRef(null);
        const [bootError, setBootError] = React.useState(null);
        React.useEffect(() => {
          if (!hostRef.current) return undefined;
          try {
            window.NetSimPlugin.mount(hostRef.current);
          } catch (error) {
            console.error('[NetLab] failed to mount', error);
            setBootError(error && error.message ? error.message : 'Unknown error');
          }
          return () => window.NetSimPlugin.destroy();
        }, []);
        return h('div', { className: 'ns-plugin-host', ref: hostRef },
          bootError ? h('div', { className: 'ns-boot-error' }, 'NetLab could not start: ' + bootError) : null
        );
      }

      function NetLabNavIcon(props) {
        const size = (props && props.size) || 20;
        const active = !!(props && props.active);
        return h('svg', {
          viewBox: '0 0 24 24',
          width: size,
          height: size,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: active ? 2.1 : 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { display: 'block' }
        },
          h('circle', { cx: '5', cy: '6', r: '2.1', key: 'a' }),
          h('circle', { cx: '19', cy: '6', r: '2.1', key: 'b' }),
          h('circle', { cx: '12', cy: '18', r: '2.1', key: 'c' }),
          h('path', { d: 'M7.1 6h9.8M6.2 7.9l4.6 8.2M17.8 7.9l-4.6 8.2', key: 'd' })
        );
      }

      return {
        inject: ['slots'],
        apply(ctx) {
          ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
            name: 'sidebar.panellist',
            id: 'net-sim',
            order: 14,
            label: 'NetLab'
          }, NetLabNavIcon));

          ctx.slots.inject('main', () => ctx.slots.register({
            name: 'main',
            key: 'net-sim'
          }, NetLabPanel));
        }
      };
    }
  });
})();
