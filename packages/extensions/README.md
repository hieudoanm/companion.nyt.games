# packages/extensions — NYT Games Companion browser extension

`@@companion.nyt.games/workspace/browser` — a companion panel for the NYT daily games
(Wordle, Connections, Strands). On each game page it mounts a floating
launcher that opens a panel with the day's puzzle data, fetched from the same
`www.nytimes.com/svc/<game>/v2/<date>.json` endpoints the games themselves
use. See `browsers/AGENTS.md` for details.

## Layout

- `browsers/typescript/src/content/index.ts` — content-script entry: mounts
  the launcher + Shadow-DOM-style panel (`nyt-games-companion-panel`), relays
  puzzle fetches through the extension runtime
- `browsers/typescript/src/content/pages.ts` — target-page detection
  (`gameFromUrl`): exact game paths on `www.nytimes.com` —
  `/games/wordle`, `/games/connections`, `/games/strands` — with trailing-slash
  and `index.html` normalization
- `browsers/typescript/src/lib/api.ts` — typed fetchers for the NYT puzzle
  endpoints plus date helpers
- `browsers/typescript/src/lib/render.ts` — puzzle payload → panel HTML
  (escaped, no raw injection)
- `browsers/typescript/public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in
  sync)
- `browsers/typescript/dist/v2` + `browsers/typescript/dist/v3` — built bundles
- `browsers/swift/` — Swift/Xcode Safari wrapper consuming only the generated
  MV3 artifact
- `browsers/download/` — packaged
  `extension-browser-nyt-games-v2.{zip,xpi}`, `extension-browser-nyt-games-v3.zip`,
  self-signed `.crx`, and Safari zip

## Commands

Run inside `browsers/`:

```bash
make typecheck && make test-coverage  # strict TS, 80% coverage threshold
make lint-check                       # eslint without --fix
make build                            # assemble typescript/dist/v2 + typescript/dist/v3
make package                          # + download/ artifacts
make safari                           # macOS Swift/Xcode wrapper package
```

The same TypeScript package commands remain available from the repository root
through `pnpm --filter @@companion.nyt.games/workspace/browser`.

## Conventions

- Manifests in `typescript/public/manifest/v2|v3/` must stay in sync (matches,
  name, version, `browser_specific_settings.gecko.id`).
- Artifact names are fixed — the landing `/downloads` page links to them on
  GitHub Releases; do not rename. `.xpi` packaging is Firefox-specific and is
  produced only from the MV2 build.
- Puzzle data comes only from the NYT `svc` endpoints of the game being
  viewed — no third-party services, no remote code.
- Rendered puzzle content must be HTML-escaped (`render.ts` owns this); the
  panel never injects raw payload HTML.
- Dependency direction is artifact-based:
  `typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.
