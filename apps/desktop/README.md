# Centralis Desktop (`apps/desktop`)

Native desktop client for **Centralis** built with **Electron** and **electron-builder**, packaging the React frontend (`apps/web`) into a native Windows installer (`.exe` NSIS wizard) and Linux bundle (`.AppImage`).

## Prerequisites

- **Node.js 20+** and **npm**
- Windows 10/11 (x64) to build the `.exe` installer

## Build the Windows Installer (`.exe`)

```bash
cd apps/desktop
npm install
npm run pack:win
```

The generated setup wizard will be placed in `apps/desktop/release/Centralis-Setup-0.1.0.exe` (excluded from Git via `.gitignore`).

## Environment Configuration

By default, the desktop client loads the bundled offline-ready frontend (`dist/web/index.html`). To point the wrapper at a live QA or Production deployment URL:

```powershell
$env:CENTRALIS_APP_URL="http://<EC2_ELASTIC_IP>"
npm start
```
