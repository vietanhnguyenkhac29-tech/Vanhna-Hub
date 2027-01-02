<div align="center">

<img src="./public/icons/icon.svg" alt="Vanhna Hub Logo" width="88" height="88" />

# Vanhna Hub

**One calm, plug-and-play super-app hub for your entire software ecosystem.**

A gentle, eye-friendly, ad-free, **100% local & offline-first** launcher and workspace designed to unite **all current and future Vanhna apps** across Web PWA, Desktop (Electron), and Mobile (Capacitor Android/iOS).

<p>
  <a href="https://vietanhnguyenkhac29-tech.github.io/Vanhna-Hub/"><img src="https://img.shields.io/badge/Try_Now-Live_Web_App-246458?style=for-the-badge&logo=githubpages&logoColor=white" alt="Open Live Web App" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases"><img src="https://img.shields.io/badge/Release-v1.0.3-22668d?style=for-the-badge&logo=github&logoColor=white" alt="Release v1.0.3" /></a>
  <a href="https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/releases"><img src="https://img.shields.io/badge/Download-Android_APK_%26_Desktop-1f7061?style=for-the-badge&logo=android&logoColor=white" alt="Download Installers" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Architecture-Zero--Rewrite_Registry-246458?style=flat-square" alt="Extensible Registry" />
  <img src="https://img.shields.io/badge/Backup-Schema_v2_%2B_AES--256--GCM-216b4d?style=flat-square" alt="Encrypted Backup v2" />
  <img src="https://img.shields.io/badge/Themes-Linen_%7C_Sepia_%7C_Mist_%7C_Dusk-9c6619?style=flat-square" alt="4 Calm Themes" />
  <img src="https://img.shields.io/badge/Privacy-No_Account_Required-4f5b99?style=flat-square" alt="No Account Required" />
  <img src="https://img.shields.io/badge/License-MIT-5d4a7a?style=flat-square" alt="MIT License" />
</p>

</div>

---

## What's New in v1.0.3 (Final Core Milestone)

- **Zero-Rewrite Plugin Core:** Add any future app to `apps-lock.json` + `src/config/apps.registry.ts` — Home, Sidebar, Switcher, Search, Storage Ring, Backup v2, Theme Bridge, Build Verification, and Offline Pre-cache adapt automatically.
- **Refined 4-Theme Color System + High Contrast:** Upgraded WCAG AA+ palettes — **Sáng Ấm (Warm Linen)**, **Giấy Sepia (Reading Sepia)**, **Sương Xanh (Cool Mist)**, and **Hoàng Hôn Dịu (Soft Dusk)** — with 6 harmonious, distinct app accents and zero harsh white/black.
- **Workspace Modes & Focus Mode (`Alt + F`):** Filter smoothly between *Tất cả*, *Học & Làm việc*, and *Gia đình & Sức khỏe*; collapse Hub chrome inside any app for distraction-free focus; reorder or hide apps right from Settings.
- **Command Center (`Ctrl + K`):** Fuzzy Vietnamese diacritic-free search across all apps, tools, and quick actions (switch themes, toggle split/focus/lock, jump to views, switch modes) with full ARIA combobox/listbox keyboard navigation.
- **Backup v2 & Optional AES-256-GCM Encryption:** Dynamically backs up all integrated apps (`localStorage` + `IndexedDB`), stays 100% backward-compatible with v1 backups, supports selective app export, and optional password encryption (`PBKDF2-SHA256`).
- **Offline Package Manager & Diagnostics:** One-click pre-cache of the entire offline bundle (`offline-manifest.json`) with progress bar, clear *Offline 100%* vs *Offline cơ bản* vs *Trực tuyến* badges, safe `vanhnahub-*` cache cleanup with confirmation, and local diagnostics.
- **Stable Electron Desktop & Android APK Updates:**
  - Electron now uses fixed preferred loopback ports (`41731..41735`) so **local data never resets between restarts**, persists window bounds & theme background (no flash), grants geolocation/camera/mic safely, adds System Tray, and attaches installers to GitHub Releases.
  - Android Capacitor CI computes monotonic `versionCode` from semver (`v1.0.3 → 10003`), declares location + camera/mic permissions, and supports persistent signing keystores via GitHub Secrets for **seamless in-place APK upgrades** without losing data.
  - Nested child Service Workers are automatically guarded/unregistered inside Hub iframes, and `sync-apps.mjs --latest` automatically bumps `CACHE_NAME` in `public/sw.js`.
- **Hardened Companion Lock & ErrorBoundary:** Single-dialog PIN lock persisted across refreshes, old-PIN verification to change/remove, progressive cooldown after 5 wrong attempts, keyboard hold-to-unlock, mobile-safe toast placement, and calm recovery screen via `ErrorBoundary`.
- **Responsive Mobile Split View:** Adapts side-by-side Split View into clean tabbed panes below `768px`, adds keyboard-accessible desktop resizer (`ArrowLeft` / `ArrowRight`), and supports `320px` phones through ultrawide monitors (`>= 1580px` 3-column bento).

---

## Integrated Ecosystem Apps (6)

| App | Version | Category | Offline | Summary |
| :--- | :--- | :--- | :--- | :--- |
| <img src="./public/apps/vanhmico/assets/icons/icon-192.png" width="28" align="absmiddle" /> **[VANHMICO](https://github.com/vietanhnguyenkhac29-tech/Vanhmico)** | `v1.0.9` | Accessibility | Basic* | 60 pronunciation lessons, 60 sign-language guides (MediaPipe), 60-card AAC board (`VI / EN / JA`). |
| <img src="./public/apps/cleanbox/assets/icon-192.png" width="28" align="absmiddle" /> **[CleanBox](https://github.com/vietanhnguyenkhac29-tech/CleanBox)** | `v3.2.1` | Utilities | 100% | 24 zero-CDN local tools for text, diff, passwords, image compress/crop/redact, PDF, VietQR, JSON/CSV, hash/JWT, units, ZIP. |
| <img src="./public/apps/shenhe-translate/assets/icon-192.png" width="28" align="absmiddle" /> **[Shenhe Translate](https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate)** | `v1.1.0` | Language | Basic* | Multilingual translation with glossary, dual-source compare, back-translation, Pinyin/Romaji, OCR, and flashcards. |
| <img src="./public/apps/yibohuy/icon-192.png" width="28" align="absmiddle" /> **[YIBOHUY](https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children)** | `v1.0.2` | Kids | Basic* | Kid-friendly weather explorer for 34 Vietnam provinces (2025), 18 global cities, 16 weather lessons, and quizzes. |
| <img src="./public/apps/hosheno/assets/icon-192.png" width="28" align="absmiddle" /> **[Hosheno](https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers)** | `v1.1.0` | Learning | 100% | Interactive 3D web book & programming dictionary with 8 calm reading themes and 63 curated technologies across 10 categories. |
| <img src="./public/apps/guana/web-app-manifest-192x192.png" width="28" align="absmiddle" /> **[Guana](https://github.com/vietanhnguyenkhac29-tech/Guana---Free-medical-gaming-software)** | `v1.0.2` | Health | 100% | 30 science-backed offline games for reflex, memory, attention, executive function, breathing, and sensory wellness. |

<sub>*Core UI/saved data work offline; live network APIs, CDN assets, or AI model downloads require internet.</sub>

---

## Adding New Apps (3 Steps, Zero Core Changes)

1. Declare the repository in [`apps-lock.json`](./apps-lock.json) (supports pure static repos **and** Vite/npm repos via `"build": { "type": "npm", "distDir": "dist", "stripPwaSw": true }`).
2. Run `npm run sync-apps -- --only <id>` (automatically guards nested SWs & writes `vanhnahub-meta.json`).
3. Add 1 entry in [`src/config/apps.registry.ts`](./src/config/apps.registry.ts), then run `npm run verify`.

---

## Seamless Android APK Signing (Optional GitHub Secrets)

To allow Android to **update over an existing APK without uninstalling or losing data**, add these 4 repository secrets in **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64` — Base64 content of your `.jks` keystore
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

If not yet configured, CI safely builds a debug APK with a reminder warning.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Command Center (search apps, tools & quick actions) |
| `Alt + 0` | Return to Home |
| `Alt + 1` → `Alt + 6` | Open ecosystem apps directly |
| `Alt + S` | Toggle Split View |
| `Alt + F` | Toggle Zen / Focus Mode |
| `Alt + L` | Enable Companion Lock |
| `Esc` | Close active dialog / drawer / exit Focus Mode |

---

## Development

```bash
npm install                          # Install dependencies
npm run sync-apps                    # Sync pinned upstream apps
node scripts/sync-apps.mjs --latest  # Pull latest commits + auto-bump sw.js
npm run dev                          # Local dev server
npm run verify                       # Typecheck + Vitest + Build + Offline audit
npm run electron:dev                 # Run Electron desktop shell
npm run electron:build:win           # Build Windows installer
```

---

## Security, Privacy & License

- [Security Policy](./SECURITY.md) · [Contributing Guide](./CONTRIBUTING.md) · [MIT License](./LICENSE)
- Issues & feedback: [GitHub Issues](https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub/issues) · **vietanhnguyenkhac29@gmail.com**
