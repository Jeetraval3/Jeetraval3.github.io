# JeetOS — Jeet Raval Portfolio

> **An interactive tiny operating system portfolio** — zero frameworks, zero build step, zero external runtime dependencies, zero CDN requests.

## Directory Layout
- `index.html`, `styles.css`, `app.js`, `data.js` — Core shell, design tokens, and single source of truth
- `modules/` — Isolated ES modules (`terminal.js`, `palette.js`, `blueprint.js`, `scheduler.js`, `paging.js`, `emu8085.js`, `logiclab.js`, `taskmgr.js`, `dsa-lab.js`, `credentials.js`, `resume.js`, `journey-contact.js`, `kernel-log.js`, `i18n.js`, `theme.js`, `a11y.js`)
- `assets/fonts/` — Local `.woff2` files (`Space Grotesk`, `JetBrains Mono`)
- `assets/certs/`, `assets/badges/` — Certificate & badge asset drop folders
- `tests.html`, `tests.js` — Vanilla self-test suite
- `404.html` — Kernel-panic 404 page
- `manifest.webmanifest`, `sw.js` — Offline shell PWA support

---

## How to Add a Project in 2 Minutes

Open `data.js` and append a new object to `PROJECTS`:

```js
{
  id: 'my-new-project',
  pid: 216,
  dwgNo: 'DWG-PRJ-07',
  title: 'Project Title',
  statusBadge: 'personal project', // allowed: 'SIH 2026 build' | 'personal project' | 'prototype' | 'startup concept' | 'working hardware' | 'coursework'
  summary: 'Short honest description of what the code does.',
  stack: ['C++', 'Linux'],
  repos: [
    { label: 'Main Repo', url: 'https://github.com/Jeetraval3/your-repo', role: 'full-stack' }
  ],
  myRole: '',
  teammates: '',
  demoUrl: '',
  videoUrl: '',
  failureTargetNodeId: 'node-2',
  failureMessage: 'Explain what happens when node-2 fails.',
  nodes: [
    {
      id: 'node-1', label: 'Client', sub: 'Browser', x: 60, y: 120,
      purpose: '...', stack: '...', responsibilities: '...', io: '...',
      tradeoffs: '...', failureModes: '...', security: '...', improveNext: '...'
    },
    {
      id: 'node-2', label: 'Service', sub: 'API', x: 320, y: 120,
      purpose: '...', stack: '...', responsibilities: '...', io: '...',
      tradeoffs: '...', failureModes: '...', security: '...', improveNext: '...'
    }
  ],
  edges: [
    { from: 'node-1', to: 'node-2', label: 'HTTPS' }
  ]
}
```

Save `data.js`. The blueprint canvas, VFS `/projects/`, `projects` CLI command, command palette, and `Resume.sh` update automatically.

---

## How to Add a Credential in 2 Minutes

1. Drop your certificate image/PDF into `assets/certs/` (or badge graphic into `assets/badges/`).
2. Open `data.js` and edit one of the empty `CREDENTIALS` slots (`slot-05-empty` or `slot-06-empty`), or add a new object:
   - Set `status: 'filled'`
   - Fill `title`, `issuer`, `issuedOn`, `credentialId`, `verifyUrl`
   - Set `imageUrl: './assets/certs/your-file.png'` (or `pdfUrl`)
   - Add tags to `skills: ['...']`
3. Save `data.js`. The PCIe Credentials Vault, CLI (`credentials`, `cat /credentials/...`), command palette, `Resume.sh`, and JSON-LD `hasCredential` schema update automatically.

---

## How to Deploy Free on GitHub Pages

1. Push this repository to GitHub (e.g., `Jeetraval3/Portfolio` or `Jeetraval3.github.io`).
2. Go to **Repository Settings -> Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** -> `main` -> `/ (root)`.
4. Save. All paths in JeetOS are relative (`./`), so it works at both root domains and `/Portfolio/` subpaths.

---

## How to Run the Self-Tests

1. Serve the folder over HTTP (required for ES modules):
   ```sh
   python -m http.server 4173
   ```
2. Open `http://127.0.0.1:4173/tests.html`.
3. Every assertion for the CPU scheduler, page replacement (including Belady's anomaly), 8085 emulator flags, 5-field cron parser, CLI pipes, and `data.js` schema validator must report `PASS`.
