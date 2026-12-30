# NYT Games Companion

A browser extension that adds a floating companion panel to the New York Times
daily games — [Wordle](https://www.nytimes.com/games/wordle),
[Connections](https://www.nytimes.com/games/connections) and
[Strands](https://www.nytimes.com/games/strands). The panel shows the day's
puzzle data (solution, categories, theme words) on demand, fetched from the
same NYT endpoints the games themselves use.

Spoiler warning: the panel reveals answers. It is a companion for after you've
played — or for when you're truly stuck.

## What it does

- Detects the game pages exactly (`www.nytimes.com` +
  `/games/wordle|connections|strands`, tolerant of trailing slashes and
  `index.html`).
- Mounts a small round launcher button; click it to open the companion panel.
- Fetches the puzzle for today's date from
  `www.nytimes.com/svc/<game>/v2/<date>.json` through the extension runtime,
  and renders it escaped — no raw HTML injection.
- Panel actions: reload the puzzle data, close the panel.
- No account, no analytics, no third-party services.

## Build

```bash
pnpm install   # from the repo root
make build     # from packages/extensions/browsers: esbuild + typescript/dist/
make package   # also produces download/*.zip + *.xpi + *.crx
```

`typescript/dist/v3/` is the Manifest V3 build (Chrome, Edge, and Chromium browsers).
`typescript/dist/v2/` is the Manifest V2 build for Firefox and legacy browsers.

## Install (development)

- Chrome/Edge: `chrome://extensions` → enable Developer mode → "Load unpacked" →
  select `packages/extensions/browsers/typescript/dist/v3`.
- Firefox: `about:debugging` → "This Firefox" → "Load Temporary Add-on" → select
  `packages/extensions/browsers/typescript/dist/v2/manifest.json`.

## Develop

Run inside `packages/extensions/browsers`:

```bash
make typecheck       # tsc --noEmit
make test-coverage   # vitest, 80% coverage thresholds
make lint-check      # eslint without --fix
make format-check    # prettier
make build           # assemble typescript/dist/v2 + typescript/dist/v3
make safari          # macOS: package the Swift/Safari wrapper
```

Tests use Vitest + jsdom with v8 coverage enabled and 80% thresholds. Test files
live in a `__tests__/` directory beside the unit they cover.

## Layout

```text
typescript/             WebExtension package (source, manifests, tests, esbuild)
  src/content/          page detection, panel mount, injected styles
  src/lib/              NYT puzzle API fetchers + escaped rendering
  src/features/         theme state and floating Shadow DOM widget
  public/manifest/      synchronized MV2 + MV3 manifests
  scripts/make-crx.mjs   self-signed CRX3 packager
  dist/v2 dist/v3       assembled extensions (generated, gitignored)
swift/                  SwiftUI host app + Safari web-extension wrapper
  Resources/            generated copy of typescript/dist/v3 — do not edit
download/               final shared zip/xpi/crx/Safari artifacts (gitignored)
```

Dependency direction is one-way and artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.
