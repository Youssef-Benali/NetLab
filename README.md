# NetLab — Network Simulator

NetLab is a self-contained network topology simulator with two ways to run it:

- **Browser — no installation:** open [net-sim.html](net-sim.html) directly in a modern browser.
- **DeepSeek Harness plugin:** install this folder as a local plugin in the Harness Web UI.

**Features:**

- Drag-and-drop devices: PC, server, router, L2/L3 switch, firewall, internet.
- Subnet zones: auto IP assignment, CIDR validation, calculator, split, move, resize, duplicate.
- VLANs, access/trunk ports, firewall ACLs, default-deny.
- Ping, TCP port test, traceroute, packet animation, and failure explanations.
- Local saved projects, Recent list, JSON import/export, SVG/PNG export.
- Light/dark themes and responsive layout.

No build step, dependencies, external fonts, images, or network requests are required.

## Requirements

### Browser-only use

- A modern browser (Chrome, Edge, Firefox, or Safari).
- **No DeepSeek Harness, Node.js, or build step is needed.**
- For reliable saved projects, serve `net-sim.html` over HTTP(S) or use a hosted copy. Some browsers restrict `localStorage` when the file is opened via `file://`.

### DeepSeek Harness plugin use (optional)

- A DeepSeek Harness installation with the Web UI.
- The Harness must expose the root Client slots `main` and `sidebar.panellist`. If an older Harness does not show the NetLab icon after installation, use `net-sim.html` in a browser instead.

## Use directly in a browser

1. Clone or download this repository.
2. Open `net-sim.html` by double-clicking it, or drag it into a browser window.
3. Optionally, host the file on GitHub Pages, Netlify, Cloudflare Pages, or any static web server.

For a quick local HTTP server:

```powershell
cd "C:\path\to\this\repository"
python -m http.server 8080
```

Then open `http://localhost:8080/net-sim.html`.

## Optional: install as a DeepSeek Harness plugin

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

- Automatic drafts and named projects are stored in the browser's `localStorage` for the current origin. A `file://` page, a local server, a hosted page, and the Harness Web UI are separate stores.
- They are **not** part of this repository and do not travel automatically to another computer.
- To move a topology between browsers or Harnesses, use **Import / export → Topology JSON**, then **Import JSON** on the other installation.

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
├── net-sim.html         # Standalone browser build (no Harness required)
├── client.js            # Client plugin + full NetLab UI
├── index.js             # Host half of the bundle
├── cordis.patch.yml     # Bundle plugin row
├── package.json         # DSH bundle manifest
├── locale/en.json       # Plugin Manager title/description
├── icon.svg             # Plugin icon
└── README.md
```
