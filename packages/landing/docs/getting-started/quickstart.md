---
title: Quickstart
order: 1
---

# Quickstart

## Install the extension

Grab a package from the
[downloads](https://hieudoanm.github.io/@companion.nyt.games/workspace/downloads/)
page, or run the install script:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/@companion.nyt.games/workspace/master/scripts/install.sh | bash
```

The script detects your browser and installs the right build — Chromium MV3
(`.zip`/`.crx`) or Firefox/legacy MV2 (`.xpi`/`.zip`).

## See the beautified login page

1. Open [www.nytimes.com/games/login](https://www.nytimes.com/games/login) —
   or log out and revisit it.
2. Instead of the bare default page you get a styled card layout in the
   official NYT Games palette (`#ff6600` on `#f6f6ef`), with a brand bar
   and footnote. Use the floating widget for quick actions or to cycle the
   auto/light/dark theme. `/forgot` (password reset) gets the same treatment.

## Try the mobile app

Build the Tauri app (`pnpm --filter @@companion.nyt.games/workspace/tauri tauri:dev`) — the
Posts section serves live top/new/best/ask lists fetched in the app from
the public NYT Games API. No account, no key.
