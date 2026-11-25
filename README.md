# NetLab — Network Simulator

A self-contained DeepSeek Harness Web UI plugin for building, saving, and testing network topologies.

- Drag-and-drop devices: PC, server, router, L2/L3 switch, firewall, internet.
- Subnet zones: auto IP assignment, CIDR validation, calculator, split, move, resize, duplicate.
- VLANs, access/trunk ports, firewall ACLs, default-deny.
- Ping, TCP port test, traceroute, packet animation, and failure explanations.
- Local saved projects, Recent list, JSON import/export, SVG/PNG export.
- Light/dark themes and responsive layout.

No build step, dependencies, external fonts, images, or network requests are required.

## Requirements

- A DeepSeek Harness installation with the Web UI.
- The Harness must expose the root Client slots `main` and `sidebar.panellist`. If an older Harness does not show the NetLab icon after installation, use the standalone HTML file instead.

## Install on another DeepSeek Harness

1. Copy or clone this repository folder to the other computer. This repository root **is** the installable plugin bundle.
2. Open DeepSeek Harness.
3. Open **Plugins** (or **Settings → Plugins**).
4. Choose **Add plugin** and select this local folder.
5. Enable **`@local/net-simulator`** if it is listed as disabled.
6. Restart/refresh the Harness page if the new panel does not appear immediately.
7. Click the **NetLab** icon in the left sidebar.

No `npm install`, build command, or network access is needed for installation.

## Quick use

1. Drag a device from the left palette onto the canvas.
2. Drag from one port dot to another to connect devices.
3. Select the subnet-zone tool and drag a rectangle; set its CIDR and color.
4. Drop devices inside the zone to auto-assign IPs.
5. Hold **Alt** (Option on macOS) and drag a device or zone to duplicate it.
6. Use **Ping** / **TCP** and click a source then a destination.
7. Open **Import / export** to save a full local project, restore a recent project, or export JSON/SVG/PNG.

## Where saved projects live

- Automatic drafts and named projects are stored in the browser's `localStorage` for the current DSH origin/profile.
- They are **not** part of this repository and do not travel automatically to another computer.
- To move a topology between Harnesses or browsers, use **Import / export → Topology JSON**, then **Import JSON** on the other installation.

## Standalone version

`net-sim.html` is the same interface as one self-contained HTML file. Open it directly in a browser if the plugin cannot be installed in an older Harness.

## Push this repository to GitHub

Create an empty repository on GitHub first (do not add a README, `.gitignore`, or license), then run:

```powershell
cd "C:\path\to\this\repository"
git remote add origin https://github.com/<YOUR-USER>/<YOUR-REPO>.git
git push -u origin main
```

If `origin` already exists:

```powershell
git remote set-url origin https://github.com/<YOUR-USER>/<YOUR-REPO>.git
git push -u origin main
```

GitHub will ask for authentication. Use a personal access token or SSH (`git@github.com:<YOUR-USER>/<YOUR-REPO>.git`).

## Repository layout

```text
.
├── client.js            # Client plugin + full NetLab UI
├── index.js             # Host half of the bundle
├── cordis.patch.yml     # Bundle plugin row
├── package.json         # DSH bundle manifest
├── locale/en.json       # Plugin Manager title/description
├── icon.svg             # Plugin icon
└── net-sim.html         # Standalone single-file build
```
