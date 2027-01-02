<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="88" height="88" />

# Vanhna Hub

### One calm workspace for everything you use every day — zero ads, zero logins, 100% yours.

**Vanhna Hub** brings together **6 everyday web apps** — accessibility & speech, 24 local file utilities, multilingual translation, kids' weather, programming handbook, and science-backed cognitive games — inside **one serene, offline-first super-app** for Web, Desktop, and Android.

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Try_Now-Live_Web_App-246458?style=for-the-badge&logo=githubpages&logoColor=white" alt="Try Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/latest"><img src="https://img.shields.io/badge/Get_Desktop_%26_APK-v1.0.3-22668d?style=for-the-badge&logo=github&logoColor=white" alt="Download v1.0.3" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/6_Apps-180%2B_Lessons_%C2%B7_24_Tools_%C2%B7_30_Games-246458?style=flat-square" alt="Ecosystem stats" />
  <img src="https://img.shields.io/badge/Privacy-No_Account_%C2%B7_No_Tracking-9c6619?style=flat-square" alt="Privacy" />
  <img src="https://img.shields.io/badge/Offline-195_Cached_Files-216b4d?style=flat-square" alt="Offline" />
  <img src="https://img.shields.io/badge/Backup-AES--256--GCM-4f5b99?style=flat-square" alt="Encrypted backup" />
  <img src="https://img.shields.io/badge/License-MIT-5d4a7a?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#why-vanhna-hub">Why Vanhna Hub</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#who-its-for">Who It's For</a> ·
  <a href="#meet-the-ecosystem">Ecosystem (6 Apps)</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#downloads">Downloads</a> ·
  <a href="#adding-new-apps">Add Apps</a>
</p>

</div>

---

## Why Vanhna Hub?

Most personal tools live scattered across browser tabs, bookmarks, and separate installs — each with its own dark mode, update habit, and lost data. **Vanhna Hub turns them into one quiet, dependable home.**

| Without a Hub | With **Vanhna Hub** |
| :--- | :--- |
| 6 separate URLs, tabs, and bookmarks to juggle | **One launcher** with keep-alive workspaces & instant switching |
| Harsh white pages or pure-black themes that tire your eyes | **4 calm WCAG AA+ themes** synced live across apps without reloading |
| Lose your notes or cards when clearing one site | **Unified Backup v2** (`localStorage` + `IndexedDB`) with optional **AES-256-GCM** |
| Re-learn every tool's layout and shortcuts | **One Command Center (`Ctrl+K`)**, Split View (`Alt+S`), and Focus Mode (`Alt+F`) |
| Apps break when Wi-Fi drops | **Offline-first PWA** — pre-cache all **195 local files** in one click |
| Rebuilding the shell every time you make a new app | **Zero-rewrite registry** — drop in a config entry and everything plugs in automatically |

<p align="center">
  <strong>Calm by design</strong> &nbsp;·&nbsp; <strong>Private by default</strong> &nbsp;·&nbsp; <strong>Offline-first</strong> &nbsp;·&nbsp; <strong>Built to grow</strong>
</p>

---

## Preview

<table width="100%">
  <tr>
    <td align="center" valign="top" width="76%">
      <img src="./docs/showcase/desktop-home.png" alt="Vanhna Hub v1.0.3 Desktop Home" width="100%" />
      <br /><sub><strong>Desktop Home (1440×900 · Warm Linen)</strong> — device storage ring, pinned shortcuts, workspace modes & all 6 apps</sub>
    </td>
    <td align="center" valign="top" width="24%">
      <img src="./docs/showcase/mobile-home.png" alt="Vanhna Hub v1.0.3 Mobile Home" width="100%" />
      <br /><sub><strong>Mobile Home (390×844)</strong> — airy touch UI with floating bottom dock</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/showcase/desktop-install.png" alt="Vanhna Hub v1.0.3 Install Center" width="84%" />
  <br /><sub><strong>Cross-Platform Install Center (Cool Mist)</strong> — detects your OS automatically and checks the latest GitHub Releases</sub>
</p>

---

## Who It's For

- **Everyday Productivity & Creators:** Jump from cleaning messy PDF text, redacting IDs, compressing images, or generating **VietQR** codes in **CleanBox** straight to multilingual glossary/OCR translation in **Shenhe Translate** — side by side in **Split View (`Alt+S`)**.
- **Families, Kids & Accessibility:** Use **VANHMICO** for gentle pronunciation practice, sign language guides, and custom-photo AAC communication cards; let kids explore weather across **34 Vietnam provinces** in **YIBOHUY**; and hand over the device safely with **Companion Lock (`Alt+L`)**.
- **Learners & Mindful Wellness:** Browse **63 curated programming technologies** in **Hosheno**'s 3D reading book, then unwind with **30 science-backed reflex, memory, attention, and breathing games** in **Guana** — all completely ad-free and offline.

---

## Meet the Ecosystem

Six independent apps, unified under one roof and pinned by verified commit SHA in [`apps-lock.json`](./apps-lock.json):

| App | Version | Category | Offline | What You Can Do |
| :--- | :---: | :--- | :---: | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="28" align="absmiddle" /> **[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9` | Accessibility | Basic\* | 60 pronunciation lessons, 60 sign-language guides (MediaPipe), and a 60-card AAC board with custom photos (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="28" align="absmiddle" /> **[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.1` | Utilities | **100%** | 24 zero-CDN local tools: text cleanup, diff, passwords, image compress/crop/redact, PDF merge, VietQR, JSON/CSV, hash/JWT, units & ZIP. |
| <img src="./public/apps/shenhe-translate/assets/icon-192.png" width="28" align="absmiddle" /> **[Shenhe Translate](https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate)** | `v1.1.0` | Language | Basic\* | Multilingual translation with custom glossary, dual-source compare, back-translation, Pinyin/Romaji, OCR, and flashcards. |
| <img src="./public/apps/yibohuy/icon-192.png" width="28" align="absmiddle" /> **[YIBOHUY](https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children)** | `v1.0.2` | Kids | Basic\* | Kid-friendly weather explorer covering 34 Vietnam provinces (2025), 18 global cities, 16 meteorology lessons, and quizzes. |
| <img src="./public/apps/hosheno/assets/icon-192.png" width="28" align="absmiddle" /> **[Hosheno](https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers)** | `v1.1.0` | Learning | **100%** | Interactive 3D web book & programming dictionary with 8 calm reading themes and 63 curated technologies. |
| <img src="./public/apps/guana/web-app-manifest-192x192.png" width="28" align="absmiddle" /> **[Guana](https://github.com/vietanhnguyenkhac29-tech/Guana---Free-medical-gaming-software)** | `v1.0.2` | Health | **100%** | 30 science-backed offline games for reflex, memory, attention, executive function, breathing, and sensory wellness. |

<sub>\* Core UI & saved data run offline; live weather/translation APIs, optional CDN fonts/icons, or first-time AI model downloads need Internet.</sub>

---

## Key Features

| Area | Highlights |
| :--- | :--- |
| **Calm Visual System** | 4 WCAG AA+ themes (**Warm Linen**, **Reading Sepia**, **Cool Mist**, **Soft Dusk**) + High Contrast mode, font scaling, airy/cozy density, reduced motion, and live theme syncing into child apps. |
| **Workspace & Focus** | Keep-alive multi-app iframes, desktop Split View (`Alt+S`) with keyboard resizer, mobile tabbed Split View, Zen/Focus Mode (`Alt+F`), Workspace Modes (*All / Work / Family*), and custom app ordering/visibility. |
| **Command Center** | Fuzzy diacritic-free Vietnamese search (`Ctrl+K`) covering all 6 apps, 42+ shortcuts, and quick actions (switch themes, toggle split/focus/lock, jump to any view). |
| **1-Click Updates** | Single-click **Update now** / **Update all** with safe cache busting, daily GitHub Actions sync (`sync-ecosystem.yml`), automatic Hub SW cache bumping, and built-in GitHub Release checker. |
| **Offline & Backup v2** | One-click full offline pre-cache (`offline-manifest.json`) with progress bar, safe `vanhnahub-*` cache cleanup, per-app storage ring, **Backup v2** (backward-compatible with v1), selective export, and optional **AES-256-GCM** encryption. |
| **Privacy & Safety** | Zero accounts, zero telemetry, zero ads. Hardened **Companion Lock** (`Alt+L`) with 3s hold or salted SHA-256 PIN (persisted across refresh + progressive cooldown), strict CSP, path guards, and React `ErrorBoundary`. |

---

## Downloads

Start instantly in your browser via the **[Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/)**, or grab a native installer from **[GitHub Releases](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/latest)**:

| Platform | Package (future optimized naming) | Notes |
| :--- | :--- | :--- |
| **Web / PWA** *(All OS)* | [Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/) | Instant, auto-updating, offline-ready (`195` cached files) |
| **Windows 10 / 11** *(x64)* | `VanhnaHub-<ver>-win-setup-x64.exe` | Standard installer (recommended) — fixed local port preserves data |
| **Windows Portable** *(x64)* | `VanhnaHub-<ver>-win-portable-x64.exe` | Run without installing |
| **macOS** *(Apple Silicon)* | `VanhnaHub-<ver>-mac-arm64.dmg` | M1 / M2 / M3 / M4 |
| **macOS** *(Intel)* | `VanhnaHub-<ver>-mac-x64.dmg` | x86_64 Macs |
| **Linux** *(x64)* | `VanhnaHub-<ver>-linux-x64.AppImage` | Portable executable (`chmod +x`) |
| **Linux** *(Debian/Ubuntu)* | `VanhnaHub-<ver>-linux-x64.deb` | System package |
| **Android & ChromeOS** | `VanhnaHub-<ver>-android.apk` | Capacitor APK (Camera, Mic & Location permissions; SHA-256 in Release notes) |

> **iPhone / iPad:** Open the Live Web App in Safari → **Share** → **Add to Home Screen**. Always export a `.vanhnahub.json` backup before major APK upgrades.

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

Plugging a new static Web/PWA or Vite/React app into Vanhna Hub takes **3 steps** with **zero core changes**:

1. **Declare upstream source** in [`apps-lock.json`](./apps-lock.json) (supports static repos and npm builds via `"build": { "type": "npm", "distDir": "dist", "stripPwaSw": true }`).
2. **Sync the clean bundle:**
   ```bash
   node scripts/sync-apps.mjs --only <app-id>
   ```
   *(Automatically neutralizes child Service Workers, guards iframe SW calls, and writes `vanhnahub-meta.json`.)*
3. **Register metadata & shortcuts** in [`src/config/apps.registry.ts`](./src/config/apps.registry.ts), then run `npm run verify`.

Home, Sidebar, 9-dot Switcher, Command Center, Storage Ring, Backup v2, Theme Bridge, Update Checker, and Offline Pre-cache all update automatically.

### Seamless Android APK Upgrades (One-Time Setup)

To let Android **update in-place without uninstalling or losing data**, add these 4 secrets in **Settings → Secrets and variables → Actions**:

`ANDROID_KEYSTORE_BASE64` · `ANDROID_KEYSTORE_PASSWORD` · `ANDROID_KEY_ALIAS` · `ANDROID_KEY_PASSWORD`

When set, CI produces a **minified, resource-shrunk, signed release APK** with monotonic `versionCode` from semver (`v1.0.3 → 10003`).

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
  <sub>Built with calm care to grow alongside your entire software ecosystem.</sub>
</div>
