<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="88" height="88" />

# Vanhna Hub

**One calm, extensible super-app hub for your entire software ecosystem.**

Inspired by the effortless familiarity of Google One — reimagined as a gentle, eye-friendly, ad-free, **100% local & offline-first** launcher and workspace uniting **5 production apps** across Web, Desktop, and Mobile.

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Try_Now-Live_Web_App-2f6f62?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/Release-v1.0.2-2b6887?style=for-the-badge&logo=github&logoColor=white" alt="Release v1.0.2" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.2"><img src="https://img.shields.io/badge/Download-Android_APK-33756c?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Ecosystem-5_Integrated_Apps-2f6f62?style=flat-square" alt="5 Integrated Apps" />
  <img src="https://img.shields.io/badge/Offline-100%25_Local--First-2e7556?style=flat-square" alt="Offline-First" />
  <img src="https://img.shields.io/badge/Privacy-No_Account_Required-2f6f62?style=flat-square" alt="No Account Required" />
  <img src="https://img.shields.io/badge/Themes-Warm_Linen_%7C_Sepia_%7C_Soft_Dusk-a87228?style=flat-square" alt="Calm Themes" />
  <img src="https://img.shields.io/badge/License-MIT-665f87?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="#why-vanhna-hub">Why Vanhna Hub</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#integrated-apps">Integrated Apps</a> ·
  <a href="#platform-capabilities">Capabilities</a> ·
  <a href="#updates--offline-architecture">Updates &amp; Sync</a> ·
  <a href="#adding-new-apps">Add Apps</a> ·
  <a href="#install-everywhere">Install</a> ·
  <a href="#whats-new-in-v102">Changelog</a>
</p>

</div>

---

## Why Vanhna Hub?

Great independent apps often end up scattered across bookmarks, devices, and separate tabs — each with its own settings, backups, and update cycle. **Vanhna Hub** brings them into one serene, unified workspace designed to grow alongside every project you build:

| Built to Scale | Gentle on the Eyes | Familiar &amp; Fast | Truly Private |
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

## Integrated Apps

Vanhna Hub currently bundles **5 production apps** from the Vanhna ecosystem (all pinned &amp; verified in [`apps-lock.json`](./apps-lock.json) for reproducible offline-first builds):

| App | Version | Category | Summary |
| :--- | :--- | :--- | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9` | Accessibility &amp; Speech | 60 pronunciation lessons, 60 sign-language guides with MediaPipe tracking, and a 60-card AAC communication board with custom photo cards (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.1` | Everyday Utilities | 24 zero-CDN local tools for text cleanup, diffing, passwords, image compression, PDF merge, ID redaction, VietQR, JSON/CSV, hashing/JWT, unit conversion, and ZIP archives. |
| <img src="./public/apps/shenhe-translate/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[Shenhe Translate](https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate)** | `v1.0.0` | Translation &amp; OCR | Multilingual translation with custom terminology glossary, dual-source comparison, back-translation checks, Pinyin/Romaji, OCR, and 3D flashcards. |
| <img src="./public/apps/yibohuy/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[YIBOHUY](https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children)** | `v1.0.2` | Weather &amp; Kids | Playful pastel weather explorer covering 34 Vietnam provinces (2025), 18 world cities with local timezones, 16 weather lessons, and an interactive quiz. |
| <img src="./public/apps/hosheno/assets/icon-192.png" width="32" align="absmiddle" /> &nbsp;**[Hosheno](https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers)** | `v1.0.2` | Learning &amp; Docs | Full-screen 3D web book &amp; programming handbook with 8 calm reading themes, 63 curated technologies across 10 core categories, and local bookmarks. |

> *Additional ecosystem apps can be plugged into Vanhna Hub anytime via the registry — no core rewrite required.*

---

## Platform Capabilities

- **Modular Launcher &amp; 9-Dot App Switcher:** Move effortlessly between Home, every integrated app, Storage &amp; Backup, Install Center, and Settings from a compact sidebar rail, top switcher, or mobile bottom dock.
- **Keep-Alive Multi-App Workspace:** Switch between apps without losing active drafts, selections, or scroll positions.
- **Dynamic Split View (`Alt + S`):** Run any two integrated apps side by side with a smooth draggable divider and instant pane selectors on desktop and wide tablets.
- **Global Diacritic-Free Search (`Ctrl + K`):** Indexes every app and tool shortcut (supports Vietnamese with or without accents) and lets you pin favorites right to Home.
- **Unified Backup &amp; Restore (`.vanhnahub.json`):** Exports Hub preferences plus integrated app `localStorage` / `IndexedDB` namespaces into a validated archive (PIN hashes excluded for safe device transfers).
- **On-Device Storage Ring:** Measures actual local storage usage and lets you clear temporary offline caches without risking personal data.
- **Companion Lock (`Alt + L`):** Locks directly on the current screen (no forced app switch) with a 3-second hold unlock or optional salted SHA-256 PIN (4–6 digits).
- **Visual Comfort &amp; Accessibility:** 3 gentle color themes (**Warm Linen**, **Reading Sepia**, **Soft Dusk**), dynamic font scaling (`Normal / Large / Extra Large`), layout density (`Airy / Cozy`), reduced-motion mode, and responsive support from `320px` phones to ultrawide monitors.
- **Non-Intrusive Preference Sync:** Automatically propagates compatible theme and accessibility settings into integrated apps without editing their upstream source code.
- **Official App Avatars:** Renders each app's native icon across cards, switcher menus, sidebars, search results, recent activity, and split-view headers (with clean SVG fallback).

---

## Updates &amp; Offline Architecture

Vanhna Hub uses a **single unified Service Worker** ([`public/sw.js`](./public/sw.js)) so integrated apps never fight over caches or get stuck on mixed partial updates:

1. **No Conflicting Child Service Workers:** During sync, [`scripts/sync-apps.mjs`](./scripts/sync-apps.mjs) automatically replaces each bundled child app's `sw.js` with a tiny self-unregistering cleanup stub that removes only legacy caches belonging to that app — never wiping Vanhna Hub's cache or serving stale files.
2. **Network-First Code &amp; Metadata, Offline-Ready Always:** HTML, JS, CSS, JSON, iframe documents, and `vanhnahub-meta.json` are fetched network-first when online (so updates arrive as a complete, matching set) and fall back seamlessly to cache when offline. Static media/icons remain cache-first with background refresh.
3. **One-Click Update Checker (`Kiểm tra cập nhật` → `Cập nhật ngay`):** Compares each app's bundled metadata against GitHub's latest commit and release tag. When an app updates upstream before the next Hub sync:
   - Unregisters any legacy child Service Worker for that app and clears its old cache.
   - Switches immediately to the latest live deployment with a cache-buster query (preserving `#hash` routes).
   - Automatically returns to the local offline bundle once the Hub sync catches up.
4. **Automated Upstream Sync ([`sync-ecosystem.yml`](./.github/workflows/sync-ecosystem.yml)):** Runs daily, manually, or on `repository_dispatch` (`ecosystem-app-updated`), pulls the latest commits, auto-detects the latest semver release tag for every app, runs `npm run verify`, commits updated `apps-lock.json` &amp; `public/apps/`, and redeploys GitHub Pages.

### Optional: Instant Push Trigger from Any Child App

Add this step to a child repository's GitHub Actions workflow (with a `repo`-scoped PAT saved as `HUB_DISPATCH_TOKEN`):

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

## Adding New Apps

Plugging a new static Web/PWA app into Vanhna Hub takes **3 steps**:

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
2. **Sync the clean bundle** locally (child `sw.js` is neutralized automatically):
   ```bash
   npm run sync-apps
   ```
3. **Register metadata &amp; shortcuts** in [`src/config/apps.registry.ts`](./src/config/apps.registry.ts) (`id`, `name`, `avatarUrl`, `entryUrl`, `fallbackUrl`, `allowPermissions`, `storageKeys`, and searchable `shortcuts`), then run `npm run verify`.

The Hub automatically wires the new app into the **Home grid**, **Sidebar**, **9-dot App Switcher**, **Split View**, **Global Search**, **Update Checker**, and **Unified Backup**.

---

## Install Everywhere

| Platform | Recommended Option |
| :--- | :--- |
| **Web (All Browsers)** | Open the [Live Web App](https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/) and install as an offline PWA. |
| **Android &amp; ChromeOS** | Download **`VanhnaHub-v1.0.2.apk`** from [Releases](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases/tag/v1.0.2), or install via Chrome / Samsung Internet. |
| **iPhone / iPad (iOS / iPadOS)** | Open in **Safari** → **Share** → **Add to Home Screen** (full safe-area offline PWA). |
| **Windows 10 / 11** | Install via Edge/Chrome PWA, or build the **Electron** installer (`npm run electron:build:win`). |
| **macOS &amp; Linux** | Use PWA (*Add to Dock* on Safari / Chrome), or grab Electron artifacts (`.dmg`, `.AppImage`, `.deb`) from Actions / Releases. |
| **HarmonyOS** | Add to Home Screen from browser, or install the `.apk` on Android-compatible versions. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open global search across all apps &amp; shortcuts |
| `Alt + 0` | Return to Home |
| `Alt + 1` → `Alt + 5` | Jump directly to each integrated app |
| `Alt + S` | Toggle side-by-side Split View |
| `Alt + L` | Enable Companion Lock on current screen |
| `Esc` | Close active dialog or mobile drawer |

---

## What's New in v1.0.2

- **Fixed stale / partial integrated app updates:** Bundled child apps (`Hosheno`, `YIBOHUY`, etc.) previously registered their own cache-first Service Workers on the same origin, serving outdated files and clearing Hub caches. Child `sw.js` files are now neutralized into safe self-unregistering cleanup stubs during sync, and the Hub's Service Worker uses network-first for HTML/JS/CSS/JSON assets with automatic offline fallback.
- **Synced latest upstream apps:** Updated **Hosheno** to **`v1.0.2`** (full-screen 3D book reader &amp; 8 calm themes) and **YIBOHUY** to **`v1.0.2`** (34 Vietnam provinces, 18 world cities, 16 lessons &amp; quiz).
- **Improved update checking &amp; live fallback:** `sync-apps.mjs --latest` now auto-detects upstream semver tags, Home cards display real bundled/live versions plus target release tags, and live/reloaded iframe URLs include safe cache-busters before `#hash` fragments.
- **Refreshed documentation &amp; metadata:** Rewrote README and updated `package.json`, `index.html`, tooltips, and `sync-ecosystem.yml` to accurately reflect the full 5-app ecosystem.
- **Consistency tests:** Added automated checks verifying `apps-lock.json` ↔ `INSTALLED_APPS` alignment, cache-buster URL formatting, and neutralized child Service Workers.

---

## Development

```bash
npm install                         # Install dependencies
npm run sync-apps                   # Sync pinned upstream apps from apps-lock.json
node scripts/sync-apps.mjs --latest # Pull latest commits + semver tags & update lockfile
npm run dev                         # Start local dev server
npm run verify                      # Typecheck + Vitest + Build + Offline audit
npm run electron:dev                # Run inside Electron desktop shell
npm run electron:build:win          # Build Windows Electron executable
```

---

## Security, Privacy &amp; License

- [Security Policy](./SECURITY.md) · [Contributing Guide](./CONTRIBUTING.md) · [MIT License](./LICENSE)
- Issues &amp; feedback: [GitHub Issues](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/issues) · **vietanhnguyenkhac29@gmail.com**

<div align="center">
  <sub>A calm, modular hub designed to grow with your entire software ecosystem.</sub>
</div>
