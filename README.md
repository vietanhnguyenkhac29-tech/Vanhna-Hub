<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="88" height="88" />

# Vanhna Hub

**One calm, extensible super-app hub for your entire software ecosystem.**

Inspired by the effortless familiarity of Google One — reimagined as a gentle, eye-friendly, ad-free, **100% local & offline-first** launcher and workspace designed to unite **all current and future Vanhna apps** across Web, Desktop, and Mobile.

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Try_Now-Live_Web_App-2f6f62?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1"><img src="https://img.shields.io/badge/Release-v1.0.1-2b6887?style=for-the-badge&logo=github&logoColor=white" alt="Release v1.0.1" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1"><img src="https://img.shields.io/badge/Download-Android_APK-33756c?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Architecture-Plugin--Style_Registry-2f6f62?style=flat-square" alt="Extensible Registry" />
  <img src="https://img.shields.io/badge/Offline-100%25_Local--First-2e7556?style=flat-square" alt="Offline-First" />
  <img src="https://img.shields.io/badge/Privacy-No_Account_Required-2f6f62?style=flat-square" alt="No Account Required" />
  <img src="https://img.shields.io/badge/Themes-Warm_Linen_%7C_Sepia_%7C_Soft_Dusk-a87228?style=flat-square" alt="Calm Themes" />
  <img src="https://img.shields.io/badge/License-MIT-665f87?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#why-vanhna-hub">Why Vanhna Hub</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#platform-capabilities">Capabilities</a> ·
  <a href="#currently-integrated-apps">Integrated Apps</a> ·
  <a href="#adding-new-apps">Add More Apps</a> ·
  <a href="#automatic-app-sync">Auto-Sync</a> ·
  <a href="#install-everywhere">Install</a>
</p>

</div>

---

## Why Vanhna Hub?

Great independent apps often live scattered across bookmarks, devices, and separate tabs — each with its own settings, backups, and update cycle. **Vanhna Hub** provides a single, serene home built to grow alongside every software project you create:

| Built to Scale | Gentle on the Eyes | Familiar & Fast | Truly Private |
| :--- | :--- | :--- | :--- |
| Registry-driven architecture plugs new web/PWA apps in via config — no shell rewrite needed. | Warm Linen, Reading Sepia, and Soft Dusk themes — never harsh white glare or pure black. | Google One–inspired layout, 9-dot app switcher, and instant diacritic-free `Ctrl + K` search. | Zero ads, zero sign-in, zero telemetry. Every byte stays strictly on your own device. |

---

## Preview

<table width="100%">
  <tr>
    <td align="center" valign="top" width="76%">
      <img src="./docs/showcase/desktop-home.png" alt="Vanhna Hub Desktop Home" width="100%" />
      <br /><strong>Desktop Home (1440×900)</strong>
      <br /><sub>Personal greeting, live device storage ring, pinned shortcuts, and official app avatars</sub>
    </td>
    <td align="center" valign="top" width="24%">
      <img src="./docs/showcase/mobile-home.png" alt="Vanhna Hub Mobile Home" width="100%" />
      <br /><strong>Mobile Home (390×844)</strong>
      <br /><sub>Airy touch layout with floating bottom navigation and drawer menu</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/showcase/desktop-install.png" alt="Cross-Platform Install Center" width="84%" />
  <br /><sub><strong>Cross-Platform Install Center</strong> — detects your OS automatically and guides setup on every device</sub>
</p>

---

## Platform Capabilities

- **Modular App Launcher & 9-Dot Switcher:** Navigate effortlessly between Home, every integrated app, Storage & Backup, Install Center, and Settings — just like a unified OS hub.
- **Keep-Alive Multi-App Workspace:** Switch between apps without losing drafts, selections, or active state.
- **Side-by-Side Split View (`Alt + S`):** Run two apps in parallel with a smooth draggable divider on desktop and wide tablets.
- **Global Diacritic-Free Search (`Ctrl + K`):** Indexes every integrated app and sub-tool automatically (supports Vietnamese with or without accents) and lets you pin favorites right to Home.
- **Unified Backup & Restore (`.vanhnahub.json`):** Bundles Hub preferences plus each app's `localStorage` / `IndexedDB` namespaces into a single schema-validated archive (excluding PIN hashes for safe device transfers).
- **Local Storage Ring:** Measures actual on-device usage and lets you clear temporary offline caches without ever risking user data.
- **Companion Lock (`Alt + L`):** 3-second hold unlock or optional salted SHA-256 PIN (4–6 digits) to keep focus inside an active app when sharing a device.
- **Accessibility & Visual Comfort:** 3 calm color themes (**Warm Linen**, **Reading Sepia**, **Soft Dusk**), dynamic font scaling (`Normal / Large / Extra Large`), layout density (`Airy / Cozy`), reduced-motion mode, and full responsive support from `320px` phones to ultrawide monitors.
- **Non-Intrusive Preference Sync:** Automatically propagates compatible theme/accessibility settings into integrated apps without modifying their upstream source code.
- **Official App Avatars:** Renders each app's native icon across cards, switcher menus, sidebars, search results, recent history, and split-view headers (with clean SVG fallback).

---

## Currently Integrated Apps

Vanhna Hub grows incrementally. **Wave 1** integrates two production apps (pinned by verified commit SHA in [`apps-lock.json`](./apps-lock.json)) while keeping the UI clean and uncluttered until you choose to add more:

| App | Version | Category | Summary |
| :--- | :--- | :--- | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9` | Accessibility & Speech | 60 pronunciation lessons, 60 sign-language guides with MediaPipe tracking, and a 60-card AAC communication board with custom photo cards (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.1` | Everyday Utilities | 24 zero-CDN local tools for text cleanup, diffing, passwords, image compression, PDF merge, ID redaction, VietQR, JSON/CSV, hashing/JWT, unit conversion, and ZIP archives. |
| <img src="./public/apps/shenhe-translate/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[Shenhe Translate](https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate)** | `v1.0.0` | Translation & OCR | Multilingual translation with custom terminology glossary, dual-source comparison, back-translation checks, Pinyin/Romaji, OCR, and flashcards. |
| <img src="./public/apps/yibohuy/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[YIBOHUY](https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children)** | `v1.0.0` | Weather & Kids | Kid-friendly interactive weather explorer teaching sunshine, rain, wind, temperature, and clothing tips by city. |
| <img src="./public/apps/hosheno/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[Hosheno](https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers)** | `v1.0.0` | Learning & Docs | Interactive web book & programming dictionary with 63 curated beginner resources across 10 core topics and local bookmarks. |

> *Future ecosystem apps (utilities, learning, finance, translation, media, etc.) can be plugged into Vanhna Hub anytime without changing the Hub core.*

---

## Adding New Apps

Plugging a new static Web/PWA app into Vanhna Hub takes **3 simple steps**:

1. **Declare the upstream source** in [`apps-lock.json`](./apps-lock.json):
   ```json
   "my-new-app": {
     "repo": "owner/my-new-app",
     "branch": "main",
     "commit": "<pinned-commit-sha>",
     "version": "1.0.0",
     "targetDir": "public/apps/my-new-app",
     "excludePaths": [".git", ".github", "README.md"]
   }
   ```
2. **Sync the clean bundle** locally (same-origin for 100% offline & backup support):
   ```bash
   npm run sync-apps
   ```
3. **Register its metadata & shortcuts** in [`src/config/apps.registry.ts`](./src/config/apps.registry.ts) (`id`, `name`, `avatarUrl`, `entryUrl`, `allowPermissions`, `storageKeys`, and searchable `shortcuts`), then run `npm run verify`.

The Hub automatically picks up the new app in the **Home grid**, **Sidebar**, **9-dot App Switcher**, **Global Search**, **Update Checker**, and **Unified Backup**.

---

## Automatic App Sync

Whenever any integrated app receives an update upstream, **Vanhna Hub stays in sync through two layers**:

1. **Automated GitHub Actions Sync ([`sync-ecosystem.yml`](./.github/workflows/sync-ecosystem.yml)):**
   - Runs **daily** on schedule, on **manual trigger**, or **instantly via webhook** (`repository_dispatch` with event `ecosystem-app-updated`).
   - Syncs updated commits via `node scripts/sync-apps.mjs --latest`, runs full TypeScript + Vitest + offline verification (`npm run verify`), updates `apps-lock.json`, and commits to `main` — triggering automatic **GitHub Pages** redeployment.
2. **In-App Update Checker:**
   - Click **"Check for updates" (`Kiểm tra cập nhật`)** on Home to compare every bundled app's `vanhnahub-meta.json` commit SHA against the latest commit on GitHub using the public API (gracefully offline-safe).

### Optional: Instant Push Trigger from Any Child App

Add this step to a child repository's GitHub Actions workflow (with a `repo`-scoped PAT stored as `HUB_DISPATCH_TOKEN`) so Vanhna Hub updates immediately on push:

```yaml
- name: Notify Vanhna Hub to sync
  run: |
    curl -X POST \
      -H "Accept: application/vnd.github+json" \
      -H "Authorization: Bearer ${{ secrets.HUB_DISPATCH_TOKEN }}" \
      https://api.github.com/repos/vietanhnguyenkhac29-tech/Vanhna-Hub/dispatches \
      -d '{"event_type":"ecosystem-app-updated"}'
```

---

## Install Everywhere

| Platform | Recommended Option |
| :--- | :--- |
| **Web (All Browsers)** | Open the [Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/) and install as an offline PWA. |
| **Android & ChromeOS** | Download **`VanhnaHub-v1.0.1.apk`** from [Releases](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.1), or install via Chrome / Samsung Internet. |
| **iPhone / iPad (iOS / iPadOS)** | Open in **Safari** → **Share** → **Add to Home Screen** (full safe-area offline PWA). |
| **Windows 10 / 11** | Install via Edge/Chrome PWA, or run the **Electron** build (`npm run electron:build:win`). |
| **macOS & Linux** | Use PWA (*Add to Dock* on Safari / Chrome), or grab Electron artifacts (`.dmg`, `.AppImage`, `.deb`) from CI. |
| **HarmonyOS** | Add to Home Screen from browser, or install the `.apk` on Android-compatible versions. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open global search across all apps & shortcuts |
| `Alt + 0` | Return to Home |
| `Alt + 1` / `Alt + 2` | Jump directly to app #1 / #2 |
| `Alt + S` | Toggle side-by-side Split View |
| `Alt + L` | Enable Companion Lock |
| `Esc` | Close active dialog or mobile drawer |

---

## Development

```bash
npm install                        # Install dependencies
npm run sync-apps                  # Sync pinned upstream apps
node scripts/sync-apps.mjs --latest # Pull latest commits from upstream
npm run dev                        # Start local dev server
npm run verify                     # Typecheck + Vitest + Build + Offline audit
npm run electron:dev               # Run inside Electron desktop shell
npm run electron:build:win         # Build Windows Electron executable
```

---

## Security, Privacy & License

- [Security Policy](./SECURITY.md) · [Contributing Guide](./CONTRIBUTING.md) · [MIT License](./LICENSE)
- Issues & feedback: [GitHub Issues](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/issues) · **vietanhnguyenkhac29@gmail.com**

<div align="center">
  <sub>A calm, modular hub designed to grow with your entire software ecosystem.</sub>
</div>
