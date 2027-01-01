---
title: Architecture
order: 20
---

# Architecture

NYT Games Companion is one repo, three surfaces: a browser extension, a
static marketing/docs site, and a Tauri mobile app.

## Browser extension

The smallest of the three — a single content script that injects a
stylesheet, rebuilds the login/forgot/forget pages into cards, and mounts a
floating widget for quick actions and theme control.

| Piece            | Role                                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `content` script | Matches `www.nytimes.com/games/login` + `/forgot` + `/forget`, injects bundled CSS, restructures the DOM into centered cards |
| `manifest v2/v3` | Two builds from one source — MV3 for Chrome/Edge/Chromium, MV2 for Firefox/legacy                                            |

No background worker, no popup, no network requests, no remote code — the
stylesheet and widget ship inside the extension bundle.

## Landing site (`packages/landing`)

Next.js 16 static export (`output: "export"`) → GitHub Pages:

- `/` — product page
- `/swagger/` — interactive OpenAPI docs (`swagger-ui-react`) for the
  site's API surface, spec in `public/openapi/`.
- `/downloads/` — release assets for extension + mobile.

## Mobile app (`packages/apps/cross/tauri`)

`@@companion.nyt.games/workspace/tauri` is a self-contained Next.js app (its own `src/`,
static export → `out/`) wrapped by a Tauri 2 shell for Android/iOS:

- `/` — feed picker; `/[type]/` — live HN lists (top/new/best/ask/show/job). `src/lib/posts.ts`
  is a client for the public NYT Games Firebase API; fetching happens in
  `PostsClient` at runtime so the static export never depends on the API at
  build time.
- `src-tauri/` — Tauri v2 host; `frontendDist: ../out`, `devUrl: :3100`.

CI's `mobile-tauri` job produces `nyt-games-android.apk` and
`nyt-games-ios.zip`.

## Data flow

```
www.nytimes.com/games/login
        │  content script (matched URL only)
        ▼
   bundled stylesheet + DOM rebuild → styled cards

mobile app /[type] page
        │  PostsClient (app WebView)
        ▼
   nyt-games.firebaseio.com/v0  →  top/new/best/ask lists
```

## Permissions surface

- Host permissions: `www.nytimes.com/games` only (the three auth paths).
- No `downloads`, `storage`, or `tabs` usage — the extension is purely
  presentational.
