# Contributing to Vanhna Hub

Thank you for your interest in improving **Vanhna Hub**.

## Development Setup

```bash
git clone https://github.com/vietanhnguyenkhac29-tech/Vanhna-Hub.git
cd Vanhna-Hub
npm install
npm run sync-apps
npm run dev
```

## Verification Before Submitting a PR

```bash
npm run verify
```

This runs TypeScript strict checking (`tsc --noEmit`), Vitest unit tests, production Vite bundling, and offline asset auditing.

## Updating Bundled Ecosystem Apps

- Pinned commits live in `apps-lock.json`.
- Run `node scripts/sync-apps.mjs --latest` to pull the latest commits from `VANHMICO` and `CleanBox`, then re-run `npm run verify`.
- Avoid editing files inside `public/apps/` directly so upstream sync remains clean.

## Adding a Future App

1. Add an entry to `apps-lock.json` and run `npm run sync-apps`.
2. Register the app metadata, avatar, permissions, storage prefixes, and shortcuts in `src/config/apps.registry.ts`.
3. Run `npm run verify`.
