# @@companion.nyt.games/workspace/landing

Static landing site for [NYT Games](https://www.nytimes.com/games) tools:

- `/` — project overview
- `/downloads` — browser extension artifacts (zip/xpi/crx) and mobile app
  builds (apk/zip) from GitHub Releases

Built with Next.js 16 (App Router) + Tailwind CSS 4 + DaisyUI, exported as
static files.

## Mobile app (Tauri)

The Android/iOS app is a self-contained Next.js app + Tauri 2 shell in
`packages/apps/cross/tauri` (`@@companion.nyt.games/workspace/tauri`) — it owns the story feeds (`/`, `/[type]`) and does **not** consume this package's `out/`. See its `AGENTS.md`.

```bash
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:android:init   # once
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:android:dev    # needs Android SDK/NDK
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:ios:init       # once, macOS + Xcode
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:ios:dev
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:android:build  # release artifacts
pnpm --filter @@companion.nyt.games/workspace/tauri tauri:ios:build
```

## Development

```bash
pnpm install
pnpm --filter @@companion.nyt.games/workspace/landing dev     # http://localhost:3000
pnpm --filter @@companion.nyt.games/workspace/landing build   # static export → out/
pnpm --filter @@companion.nyt.games/workspace/landing test
```

Production builds assume the GitHub Pages base path `/@companion.nyt.games/workspace` (see
`next.config.ts`); set `NEXT_PUBLIC_SITE_URL` to override the canonical origin.
