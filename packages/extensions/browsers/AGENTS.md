# AGENTS.md — packages/extensions/browsers

**NYT Games Companion** — browser extension (esbuild + TypeScript, MV2 + MV3)
that adds a floating companion panel to the NYT daily games (Wordle,
Connections, Strands). The panel shows the day's puzzle data — solution,
categories, theme words — fetched from the same `www.nytimes.com/svc/`
endpoints the games themselves use, plus word definitions and the word list.
The Safari wrapper is Swift/Xcode. Product-level documentation lives in the
repository-root `docs/` series.

Spoiler warning is contractual: this extension reveals answers. Every UI
surface must make that obvious — the panel is for after you've played, or for
when you're truly stuck.

## Structure

- `typescript/` — WebExtension package, esbuild bundles, tests, manifests
- `typescript/src/content/index.ts` — content-script entry: mounts the round
  launcher + companion panel (`nyt-games-companion-panel`), relays puzzle
  fetches to the background worker through runtime messages
- `typescript/src/content/pages.ts` — target-page detection (`gameFromUrl`):
  exact game paths on `www.nytimes.com` (`/games/wordle`, `/games/connections`,
  `/games/strands`), tolerant of trailing slashes and `index.html`
- `typescript/src/background.ts` — runtime message handler: `load-game` (NYT
  svc puzzle JSON), `define` (word definition), `all-words` (word list)
- `typescript/src/lib/api.ts` — typed fetchers (`nytGameUrl(game, date)` →
  `https://www.nytimes.com/svc/<game>/v2/<date>.json`), date helpers, the only
  place NYT endpoints are constructed
- `typescript/src/lib/render.ts` — puzzle payload → panel HTML; owns escaping,
  never injects raw payload markup
- `typescript/src/cli.ts` — Node CLI sharing the same API layer
  (`pnpm cli -- today`, `pnpm cli -- download-words`)
- `typescript/src/features/` — theme state and floating Shadow DOM widget
  (legacy shared modules; prefer the integrated panel for new UI)
- `typescript/public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in sync)
- `typescript/scripts/build.mjs` — esbuild bundle + dist assembly;
  `make-crx.mjs` — self-signed CRX3 packager
- `swift/` — SwiftUI host app, Safari web-extension handler and Xcode project
- `swift/Resources/` — generated copy of `typescript/dist/v3`; do not edit it
- `download/` — final shared artifacts:
  `extension-browser-nyt-games-v2.{zip,xpi}`, `extension-browser-nyt-games-v3.zip`,
  the self-signed MV3 `.crx`, and Safari zip

Dependency direction is artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## Commands

Run from `packages/extensions/browsers`:

```bash
make build          # esbuild + assemble typescript/dist/v2 + typescript/dist/v3
make package        # + download/extension-browser-nyt-games-v2|v3.* artifacts
make safari         # refresh TypeScript build, copy to swift/Resources, xcodebuild
make typecheck      # tsc --noEmit (strict)
make test-coverage  # vitest, 80% coverage thresholds
make lint-check     # eslint without --fix
make format-check   # prettier
```

The same commands are available from the repository root through
`pnpm --filter @@companion.nyt.games/workspace/browser`.

## Conventions

- Strict TypeScript; tests live in a `__tests__/` directory beside the unit
  they cover (`src/content/__tests__/pages.test.ts`, `src/lib/__tests__/…`).
- NYT URLs only via `typescript/src/lib/api.ts` — do not hard-code svc
  endpoints or invent undocumented API parameters elsewhere.
- All host-page rendering goes through `render.ts` escaping; puzzle payloads
  are third-party-controlled JSON and must be treated as untrusted input —
  validate/narrow with `unknown`, never `any`.
- Manifests in `typescript/public/manifest/v2|v3/` must stay in sync (matches,
  name, version, `browser_specific_settings.gecko.id`).
- Artifact names are fixed (`extension-browser-nyt-games-v2|v3.*`) — the
  landing `/downloads` page links to them on GitHub Releases; do not rename.
  `.xpi` packaging is Firefox-specific and is produced only from the MV2 build.
- Network access is limited to the NYT `svc` endpoints of the game being
  viewed plus the dictionary/word-list sources — no analytics, no third-party
  trackers, no remote code.
- Swift packaging consumes only `typescript/dist/v3`. Do not make Xcode depend
  on TypeScript sources, and do not edit generated `swift/Resources` files.

## Product contract

These rules are contractual — do not violate them when extending the extension.

**Scope restrictions — never implement:**

- Circumvention of the NYT Games paywall or subscription checks.
- Automated gameplay — the panel never plays, types, or submits on the user's
  behalf.
- Spoiler surfacing without an explicit user action — answers stay behind the
  launcher click; never inject puzzle data into the page itself.
- A backend service; the extension talks to NYT and dictionary endpoints only.

**UX requirements:**

- The launcher is small, monochrome and dismissible; it must never obstruct
  the game board or the host page's own controls.
- Respect the host page's light/dark context; match it, never override it.
- Keyboard-accessible open/close; the close action fully unmounts the panel.
- When page detection or a fetch fails, degrade silently — a missing panel is
  recoverable, a broken game page is not. The extension must never break the
  host page.

**NYT markup instability:**

- Game paths and svc response shapes are undocumented and unstable. Isolate
  detection in `content/pages.ts` and payload narrowing in `lib/api.ts`; both
  must be exhaustively unit-tested (trailing slashes, `index.html`, wrong
  hosts, non-URLs, malformed payloads).
- Never scrape the game DOM for answers — the svc endpoints are the only data
  source.

## Validation

```bash
pnpm --filter @@companion.nyt.games/workspace/browser typecheck
pnpm --filter @@companion.nyt.games/workspace/browser lint
pnpm --filter @@companion.nyt.games/workspace/browser test
pnpm --filter @@companion.nyt.games/workspace/browser build
pnpm --filter @@companion.nyt.games/workspace/browser package   # when touching manifests/packaging
```

Keep test coverage at or above 80%. Do not commit `typescript/dist/`,
`typescript/.build/`, `download/`, `typescript/coverage/`, or generated
`swift/Resources/` output.
