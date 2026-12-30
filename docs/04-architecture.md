# 04 — Architecture

pnpm workspace monorepo (in transition — see note).

## Packages

- `packages/extensions/browsers/typescript` — the WebExtension: content scripts,
  floating widget, MV2+MV3 build pipeline
- `packages/extensions/browsers/swift` — Safari wrapper shell
- `packages/landing` — marketing/downloads/docs site

## Data flow

```
game page (NYT DOM) ──► content script observers ──► storage.local
                                                          │
                                              stats widget reads aggregates
```

Everything happens inside the browser tab; there is no backend component.

## Note

The workspace tooling is in transition (pnpm/turbo vs npm workspaces under
active scaffold) — this document describes the target package layout, not the
transitional root configuration.

## Conventions

- URL targeting lives in one tested module (`src/content/pages.ts`) — the host
  is `www.nytimes.com` and target paths are exact game paths
- Selector logic is separate from aggregation logic; both are unit-tested
