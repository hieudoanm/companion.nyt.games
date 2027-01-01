---
title: Installation
order: 2
---

# Installation

The extension ships two manifest builds from the same source: **MV3** for
Chromium browsers and **MV2** for Firefox and legacy browsers.

## Install script (recommended)

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/@companion.nyt.games/workspace/master/scripts/install.sh | bash
```

Flags: `--chrome`, `--firefox`, `--legacy`, `--all`, and an optional
destination directory. The script downloads the matching artifact from the
[latest release](https://github.com/hieudoanm/@companion.nyt.games/workspace/releases/latest).

## Chromium (Chrome, Edge, Brave…)

- **`.crx`** — drag onto `chrome://extensions` (Developer mode on), or
- **`.zip`** — `chrome://extensions` → Developer mode → **Load unpacked** →
  select the unzipped folder.

## Firefox

- **`.xpi` (MV2)** — `about:debugging` → **This Firefox** → **Load Temporary
  Add-on** → pick the `.xpi` file. This is the recommended local-development path.
- **`.zip` (MV2)** — the same Firefox build, unzipped; select `manifest.json`
  inside the folder when loading a temporary add-on.

Unsigned local `.xpi` files cannot be permanently installed in release Firefox.
A permanent install requires a Mozilla-signed package.

Manual installation details are in
[how to install manually](../guides/how-to-install-manually.md).

## Mobile apps

The same product ships as Android (`nyt-games-android.apk`) and iOS
(`nyt-games-ios.zip`) builds — grab them from
[downloads](https://hieudoanm.github.io/@companion.nyt.games/workspace/downloads/).

## Building from source

```sh
git clone https://github.com/hieudoanm/@companion.nyt.games/workspace
cd @companion.nyt.games/workspace
pnpm install
pnpm --filter @@companion.nyt.games/workspace/browser build   # esbuild → typescript/dist/v2 + dist/v3
```

Load `typescript/dist/v3` (MV3) or `typescript/dist/v2` (MV2) unpacked as above.
`pnpm --filter @@companion.nyt.games/workspace/browser package` produces the release artifacts.
