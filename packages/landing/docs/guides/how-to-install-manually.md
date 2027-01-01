---
title: How to install manually
order: 11
---

# How to install manually

Use this when the
[install script](../getting-started/installation.md) doesn't fit — e.g.
installing on another machine or loading a local build.

## From a release package

Download the artifact for your browser from the
[downloads](https://hieudoanm.github.io/@companion.nyt.games/workspace/downloads/)
page or the
[latest release](https://github.com/hieudoanm/@companion.nyt.games/workspace/releases/latest).
Extension artifacts are named
`extension-browser-nyt-games-v2.{zip,xpi}`, `extension-browser-nyt-games-v3.zip`, and `extension-browser-nyt-games-v3.crx`.

### Chromium — `.crx`

1. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Drag the `.crx` onto the page, or use **Load unpacked** with the
   unzipped `.zip` instead.

### Chromium — `.zip` (unpacked)

1. Unzip `extension-browser-nyt-games-v3.zip` anywhere permanent.
2. `chrome://extensions` → Developer mode → **Load unpacked** → select the
   folder containing `manifest.json`.

### Firefox — `.xpi` (MV2, recommended)

1. Open `about:debugging#/runtime/this-firefox`.
2. Choose **Load Temporary Add-on…** and select `extension-browser-nyt-games-v2.xpi`.
3. Confirm the permissions prompt.

Unsigned local `.xpi` files cannot be permanently installed in release Firefox.
A permanent install requires a Mozilla-signed package.

### Firefox — `.zip` (MV2, unpacked)

1. Unzip `extension-browser-nyt-games-v2.zip`.
2. `about:debugging` → **This Firefox** → **Load Temporary Add-on** →
   select `manifest.json`.

> [!NOTE]
> Temporary add-ons are removed when Firefox restarts. For a permanent
> install, use a Mozilla-signed `.xpi`.

## From a local build

```sh
pnpm --filter @@companion.nyt.games/workspace/browser build   # → typescript/dist/v2 + dist/v3
```

Then load `typescript/dist/v3` (MV3) or `typescript/dist/v2` (MV2) unpacked via the steps above.
`pnpm --filter @@companion.nyt.games/workspace/browser package` produces the release artifacts.
