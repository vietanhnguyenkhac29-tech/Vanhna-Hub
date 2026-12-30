<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="88" height="88" />

# Vanhna Hub

**One calm space. Every essential Vanhna app. 100% local & offline-ready.**

Inspired by the simplicity of Google One — reimagined as a gentle, eye-friendly, ad-free personal workspace uniting **VANHMICO** and **CleanBox** across Web, Desktop, and Mobile.

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Try_Now-Live_Web_App-2f6f62?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1"><img src="https://img.shields.io/badge/Release-v1.0.1-2b6887?style=for-the-badge&logo=github&logoColor=white" alt="Release v1.0.1" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1"><img src="https://img.shields.io/badge/Download-Android_APK-33756c?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Offline-100%25_Local--First-2e7556?style=flat-square" alt="Offline-First" />
  <img src="https://img.shields.io/badge/Privacy-No_Account_Required-2f6f62?style=flat-square" alt="No Account Required" />
  <img src="https://img.shields.io/badge/Design-Warm_Linen_%7C_Sepia_%7C_Soft_Dusk-a87228?style=flat-square" alt="Calm Themes" />
  <img src="https://img.shields.io/badge/License-MIT-665f87?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#why-vanhna-hub">Why Vanhna Hub</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#included-apps">Included Apps</a> ·
  <a href="#features">Features</a> ·
  <a href="#automatic-app-sync">Auto-Sync</a> ·
  <a href="#install-everywhere">Install</a> ·
  <a href="#development">Development</a>
</p>

</div>

---

## Why Vanhna Hub?

Instead of juggling separate tabs, bookmarks, and backups, **Vanhna Hub** brings your favorite Vanhna tools into one serene, unified shell:

| Gentle on the Eyes | Familiar & Fast | Works Everywhere | Truly Private |
| :--- | :--- | :--- | :--- |
| Warm Linen, Sepia, and Soft Dusk palettes — never blinding white or harsh pure black. | Google One–inspired overview, 9-dot app switcher, and instant `Ctrl + K` search across 27 tools. | Responsive Web PWA plus Electron Desktop (`Windows`/`macOS`/`Linux`) and Capacitor Mobile (`Android`/`iOS`). | No sign-in, no cloud lock-in, no ads, no telemetry. All data stays on your device. |

---

## Preview

<table width="100%">
  <tr>
    <td align="center" valign="top" width="76%">
      <img src="./docs/showcase/desktop-home.png" alt="Vanhna Hub Desktop Home" width="100%" />
      <br /><strong>Desktop Home (1440×900)</strong>
      <br /><sub>Personal greeting, live device storage ring, pinned shortcuts, and real app avatars</sub>
    </td>
    <td align="center" valign="top" width="24%">
      <img src="./docs/showcase/mobile-home.png" alt="Vanhna Hub Mobile Home" width="100%" />
      <br /><strong>Mobile Home (390×844)</strong>
      <br /><sub>Airy spacing with floating bottom navigation</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/showcase/desktop-install.png" alt="Cross-Platform Install Center" width="84%" />
  <br /><sub><strong>Smart Cross-Platform Install Center</strong> — automatically detects your OS and guides setup</sub>
</p>

---

## Included Apps

Vanhna Hub stays intentionally focused with the **2 core bundled apps**, pinned by verified commit SHA in [`apps-lock.json`](./apps-lock.json) for rock-solid offline stability:

| App | Version | Highlights |
| :--- | :--- | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9 · SW 1.10.1` | 60 speech pronunciation lessons, 60 sign-language guides with MediaPipe tracking, and a 60-card AAC communication board with custom photo cards (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.0` | 24 zero-CDN local tools for text cleanup, diffing, passwords, image compression, PDF merge, ID redaction, VietQR, JSON/CSV, hashing/JWT, unit conversion, and ZIP archives. |

---

## Features

- **Real Official App Avatars:** VANHMICO and CleanBox display their official icons across Home cards, the 9-dot App Switcher, Sidebar, Command Palette, Recent Activity, and Split View bar (with automatic SVG fallback).
- **Keep-Alive Workspace:** Switching between VANHMICO and CleanBox preserves your active work without reloading.
- **Side-by-Side Split View (`Alt + S`):** Run VANHMICO and CleanBox simultaneously with a draggable divider on desktop screens.
- **Global Diacritic-Free Search (`Ctrl + K`):** Find both apps and all 27 sub-tools instantly (e.g., `vietqr`, `cccd`, `phat am`, `aac`). Pin favorites right to Home.
- **Unified Backup & Restore (`.vanhnahub.json`):** Export or restore Hub preferences, VANHMICO settings & IndexedDB custom AAC cards, and CleanBox notes/themes in one validated file (PIN codes are excluded for safe device transfers).
- **Local Storage Ring:** Measures real browser storage usage and lets you clear temporary offline caches without touching user notes or AAC photo cards.
- **Companion Lock (`Alt + L`):** Hold-to-unlock (3 seconds) or optional salted SHA-256 PIN (4–6 digits) to prevent accidental taps when handing a device to children or family members.
- **Personal Greeting:** Customize your welcome name locally right on the Home screen.
- **3 Calm Eye-Friendly Themes:** Switch anytime between **Warm Linen**, **Reading Sepia**, and **Soft Dusk** (or follow OS preference), plus font scaling (`Normal / Large / Extra Large`) and spacing density (`Airy / Cozy`).

---

## Automatic App Sync (How Updates Work)

Wondering what happens when **CleanBox** or **VANHMICO** ships an update? **Vanhna Hub handles it on two layers:**

1. **Automated Cloud Sync (`sync-ecosystem.yml`):**
   - A GitHub Actions workflow runs **daily** (and on manual trigger / webhook dispatch).
   - It fetches the latest commits from `VANHMICO` and `CleanBox`, runs `node scripts/sync-apps.mjs --latest`, verifies TypeScript + Vitest + offline production build (`npm run verify`), updates `apps-lock.json`, and commits cleanly to `main` — triggering automatic **GitHub Pages** redeployment.
2. **In-App Update Checker:**
   - Click **"Check for updates" (`Kiểm tra cập nhật`)** on the Home screen to compare bundled commit SHAs (`vanhnahub-meta.json`) against the latest upstream commits on GitHub via the public API.
   - Displays **Up to date** or **Update available** with the latest commit message and changelog link (gracefully offline-safe).

### Optional: Instant Sync Webhook from CleanBox or VANHMICO

To update Vanhna Hub the exact moment you push to CleanBox or VANHMICO, add this step to the child repo's GitHub Actions workflow (using a PAT secret with `repo` scope named `HUB_DISPATCH_TOKEN`):

```yaml
- name: Notify Vanhna Hub to sync immediately
  run: |
    curl -X POST \
      -H "Accept: application/vnd.github+json" \
      -H "Authorization: Bearer ${{ secrets.HUB_DISPATCH_TOKEN }}" \
      https://api.github.com/repos/vietanhnguyenkhac29-tech/Vanhna-Hub/dispatches \
      -d '{"event_type":"ecosystem-app-updated"}'
```

---

## Install Everywhere

| Platform | Recommended Method |
| :--- | :--- |
| **Web (All Browsers)** | Open the [Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/) and install as a PWA for full offline support. |
| **Android & ChromeOS** | Download **`VanhnaHub-v1.0.1.apk`** from [Releases](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1), or install via Chrome / Samsung Internet PWA. |
| **iPhone / iPad (iOS / iPadOS)** | Open in **Safari** → **Share** → **Add to Home Screen** (100% offline PWA with safe-area support). |
| **Windows 10 / 11** | Install via Edge/Chrome PWA, or build the **Electron** `.exe` (`npm run electron:build:win`). |
| **macOS & Linux** | Use PWA (*Add to Dock* on Safari / Chrome), or trigger `.github/workflows/build-desktop.yml` for `.dmg` / `.AppImage` / `.deb`. |
| **HarmonyOS** | Add to home screen from browser, or install the `.apk` on Android-compatible versions. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open global search across apps & 27 tools |
| `Alt + 0` | Go to Home |
| `Alt + 1` | Open VANHMICO |
| `Alt + 2` | Open CleanBox |
| `Alt + S` | Toggle side-by-side Split View |
| `Alt + L` | Enable Companion Lock |
| `Esc` | Close active dialog or drawer |

---

## Development

```bash
# Install dependencies
npm install

# Sync pinned versions of VANHMICO & CleanBox
npm run sync-apps

# Update bundled apps to the latest upstream commits
node scripts/sync-apps.mjs --latest

# Start dev server
npm run dev

# Run strict typecheck, unit tests, production build & offline audit
npm run verify

# Desktop (Electron)
npm run electron:dev
npm run electron:build:win
```

### Project Structure

```text
├── apps-lock.json              # Pinned commit SHAs for VANHMICO & CleanBox
├── public/
│   ├── apps/                   # Clean same-origin bundles + vanhnahub-meta.json
│   ├── icons/                  # SVG + PNG icons (96, 180, 192, 512)
│   ├── manifest.webmanifest    # PWA manifest
│   └── sw.js                   # Offline-first Service Worker
├── src/
│   ├── config/apps.registry.ts # Extensible app registry & search index
│   ├── services/               # Storage, Backup, Bridge, Updates, Lock, Platform
│   ├── components/             # Shell, Home, Split View, Command Palette, Settings
│   ├── hooks/                  # Hash Router, Hotkeys, PWA Install
│   └── styles/                 # Warm Linen, Sepia, and Soft Dusk design tokens
├── desktop/                    # Electron main, preload & electron-builder.yml
├── mobile/                     # Capacitor Android/iOS config
├── scripts/                    # sync-apps.mjs, verify-build.mjs, electron-dev.mjs
├── tests/core.test.ts          # Vitest unit tests
└── .github/workflows/          # CI, Pages, Auto-Sync, Desktop, Mobile APK
```

---

## Security, Privacy & License

- Read our [Security Policy](./SECURITY.md) and [Contributing Guide](./CONTRIBUTING.md).
- Released under the [MIT License](./LICENSE).
- Feedback & bug reports: [GitHub Issues](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/issues) · **vietanhnguyenkhac29@gmail.com**

<div align="center">
  <sub>Built with calm simplicity for the Vanhna ecosystem.</sub>
</div>
