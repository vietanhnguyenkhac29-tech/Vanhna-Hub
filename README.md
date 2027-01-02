<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="84" height="84" />

# Vanhna Hub

**One calm, plug-and-play super-app hub for the entire Vanhna ecosystem.**

An eye-friendly, ad-free, **100% local & offline-first** launcher and workspace uniting **6 integrated apps** across Web PWA, Desktop (Electron), and Android (Capacitor) — built so future apps plug in without touching the core.

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Open-Live_Web_App-246458?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/latest"><img src="https://img.shields.io/badge/Download-Desktop_Installers-22668d?style=for-the-badge&logo=github&logoColor=white" alt="Download Desktop Installers" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/latest"><img src="https://img.shields.io/badge/Download-Android_APK-1f7061?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Release-v1.0.3-246458?style=flat-square" alt="Release v1.0.3" />
  <img src="https://img.shields.io/badge/Architecture-Zero--Rewrite_Registry-4f5b99?style=flat-square" alt="Zero-Rewrite Registry" />
  <img src="https://img.shields.io/badge/Backup-v2_%2B_AES--256--GCM-216b4d?style=flat-square" alt="Backup v2" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Local-9c6619?style=flat-square" alt="100% Local Privacy" />
  <img src="https://img.shields.io/badge/License-MIT-5d4a7a?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#downloads">Downloads</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#integrated-apps">Apps (6)</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#keyboard-shortcuts">Shortcuts</a> ·
  <a href="#adding-new-apps">Add Apps</a> ·
  <a href="#development">Development</a>
</p>

</div>

---

## Downloads

Get the latest build from **[GitHub Releases](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/latest)** or launch the **[Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/)** directly:

| Platform | File Name | Notes |
| :--- | :--- | :--- |
| **Web / PWA** *(All OS)* | [Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/) | Instant, auto-updating, offline-ready (`195` pre-cached files) |
| **Windows 10 / 11** *(x64)* | `VanhnaHub-<ver>-win-setup-x64.exe` | Standard installer (recommended) — fixed local port preserves data forever |
| **Windows Portable** *(x64)* | `VanhnaHub-<ver>-win-portable-x64.exe` | Run without installing |
| **macOS** *(Apple Silicon)* | `VanhnaHub-<ver>-mac-arm64.dmg` | M1 / M2 / M3 / M4 |
| **macOS** *(Intel)* | `VanhnaHub-<ver>-mac-x64.dmg` | x86_64 Macs |
| **Linux** *(x64)* | `VanhnaHub-<ver>-linux-x64.AppImage` | Universal portable executable (`chmod +x`) |
| **Linux** *(Debian/Ubuntu)* | `VanhnaHub-<ver>-linux-x64.deb` | System package |
| **Android & ChromeOS** | `VanhnaHub-<ver>-android.apk` | Capacitor APK (includes Camera, Mic & Location permissions; SHA-256 in Release notes) |

> **Tip:** On **iPhone / iPad**, open the Live Web App in Safari → **Share** → **Add to Home Screen**. Always back up your `.vanhnahub.json` before major APK upgrades.

---

## Preview

<table width="100%">
  <tr>
    <td align="center" valign="top" width="76%">
      <img src="./docs/showcase/desktop-home.png" alt="Vanhna Hub v1.0.3 Desktop Home" width="100%" />
      <br /><sub><strong>Desktop Home (1440×900 · Warm Linen)</strong> — storage ring, pinned shortcuts, workspace modes & 6 apps</sub>
    </td>
    <td align="center" valign="top" width="24%">
      <img src="./docs/showcase/mobile-home.png" alt="Vanhna Hub v1.0.3 Mobile Home" width="100%" />
      <br /><sub><strong>Mobile Home (390×844)</strong> — touch layout with bottom dock</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/showcase/desktop-install.png" alt="Vanhna Hub v1.0.3 Install Center" width="84%" />
  <br /><sub><strong>Cross-Platform Install Center (Cool Mist)</strong> — auto-detects OS and checks latest GitHub Releases</sub>
</p>

---

## Integrated Apps

Every bundled app is pinned by verified commit SHA in [`apps-lock.json`](./apps-lock.json) and synced cleanly into `public/apps/`:

| App | Version | Category | Offline | Summary |
| :--- | :---: | :--- | :---: | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="28" align="absmiddle" /> **[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9` | Accessibility | Basic\* | 60 pronunciation lessons, 60 sign-language guides (MediaPipe), 60-card AAC board (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="28" align="absmiddle" /> **[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.1` | Utilities | **100%** | 24 zero-CDN local tools: text, diff, passwords, image compress/crop/redact, PDF, VietQR, JSON/CSV, hash/JWT, units, ZIP. |
| <img src="./public/apps/shenhe-translate/assets/icon-192.png" width="28" align="absmiddle" /> **[Shenhe Translate](https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate)** | `v1.1.0` | Language | Basic\* | Multilingual translation with glossary, dual-source compare, back-translation, Pinyin/Romaji, OCR, and flashcards. |
| <img src="./public/apps/yibohuy/icon-192.png" width="28" align="absmiddle" /> **[YIBOHUY](https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children)** | `v1.0.2` | Kids | Basic\* | Kid-friendly weather explorer for 34 Vietnam provinces (2025), 18 global cities, 16 weather lessons, and quizzes. |
| <img src="./public/apps/hosheno/assets/icon-192.png" width="28" align="absmiddle" /> **[Hosheno](https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers)** | `v1.1.0` | Learning | **100%** | Interactive 3D web book & programming dictionary with 8 calm reading themes and 63 curated technologies. |
| <img src="./public/apps/guana/web-app-manifest-192x192.png" width="28" align="absmiddle" /> **[Guana](https://github.com/vietanhnguyenkhac29-tech/Guana---Free-medical-gaming-software)** | `v1.0.2` | Health | **100%** | 30 science-backed offline games for reflex, memory, attention, executive function, breathing, and sensory wellness. |

<sub>\* Core UI & saved data run offline; live APIs, optional CDN icons/fonts, or first-time AI model downloads need Internet.</sub>

---

## Key Features

| Category | Capabilities |
| :--- | :--- |
| **Calm Visual System** | 4 WCAG AA+ themes (**Warm Linen**, **Reading Sepia**, **Cool Mist**, **Soft Dusk**) + High Contrast mode, dynamic font scaling, layout density, reduced motion, and live theme syncing across child apps. |
| **Workspace & Focus** | Keep-alive multi-app iframes, desktop Split View (`Alt+S`) with keyboard resizer, mobile tabbed Split View, Zen/Focus Mode (`Alt+F`), Workspace Modes (*All / Work / Family*), and custom app ordering & visibility. |
| **Command Center** | Fuzzy diacritic-free Vietnamese search (`Ctrl+K`) indexing all 6 apps, 42+ tools, and quick actions (switch themes, toggle split/focus/lock, jump to views). |
| **1-Click Updates** | Single-click **Update now** / **Update all** per app with safe cache busting, daily GitHub Actions ecosystem sync (`sync-ecosystem.yml`), automatic Hub SW cache bumping, and built-in GitHub Release checker for APK/Desktop. |
| **Offline & Backup v2** | One-click full offline bundle pre-cache (`offline-manifest.json`) with progress bar, safe `vanhnahub-*` cache cleanup, dynamic per-app storage ring, **Backup v2** (`localStorage` + `IndexedDB`, backward-compatible with v1), selective app export, and optional **AES-256-GCM** password encryption. |
| **Privacy & Safety** | Zero accounts, zero telemetry, zero ads. Hardened **Companion Lock** (`Alt+L`) with 3s hold or salted SHA-256 PIN (persisted across refresh + progressive cooldown), strict CSP, path traversal guards, and React `ErrorBoundary`. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Command Center (search apps, tools & quick actions) |
| `Alt + 0` | Return to Home |
| `Alt + 1` → `Alt + 6` | Launch integrated apps directly |
| `Alt + S` | Toggle side-by-side Split View |
| `Alt + F` | Toggle Zen / Focus Mode |
| `Alt + L` | Enable Companion Lock |
| `Esc` | Close active dialog / drawer / exit Focus Mode |

---

## Adding New Apps

Plugging in a new Web/PWA or Vite/React app takes **3 steps** with **zero core changes**:

1. **Declare upstream source** in [`apps-lock.json`](./apps-lock.json) (supports static repos and npm builds via `"build": { "type": "npm", "distDir": "dist", "stripPwaSw": true }`).
2. **Sync the clean bundle:**
   ```bash
   node scripts/sync-apps.mjs --only <app-id>
   ```
   *(Automatically neutralizes child Service Workers, guards iframe SW calls, and writes `vanhnahub-meta.json`.)*
3. **Register metadata & shortcuts** in [`src/config/apps.registry.ts`](./src/config/apps.registry.ts), then run `npm run verify`.

Home, Sidebar, 9-dot Switcher, Command Center, Storage Ring, Backup v2, Theme Bridge, Update Checker, and Offline Pre-cache all update automatically.

### Seamless Android APK Upgrades (One-Time Setup)

To let Android **update in-place over an installed APK without uninstalling or losing data**, add these 4 secrets in **Settings → Secrets and variables → Actions**:

`ANDROID_KEYSTORE_BASE64` · `ANDROID_KEYSTORE_PASSWORD` · `ANDROID_KEY_ALIAS` · `ANDROID_KEY_PASSWORD`

When configured, CI builds a **minified, resource-shrunk, signed release APK** with monotonic `versionCode` derived from semver (`v1.0.3 → 10003`).

---

## Development

```bash
npm install                          # Install dependencies
npm run sync-apps                    # Sync pinned upstream apps
node scripts/sync-apps.mjs --latest  # Pull latest commits + auto-bump sw.js
npm run dev                          # Local dev server
npm run verify                       # Typecheck + Vitest + Build + Offline audit
npm run electron:dev                 # Run Electron desktop shell
npm run electron:build:win           # Build Windows x64 Setup + Portable
```

---

## Security, Contributing & License

- [Security Policy](./SECURITY.md) · [Contributing Guide](./CONTRIBUTING.md) · [MIT License](./LICENSE)
- Issues & feedback: [GitHub Issues](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/issues) · **vietanhnguyenkhac29@gmail.com**

<div align="center">
  <sub>A calm, modular home built to grow with your entire software ecosystem.</sub>
</div>
