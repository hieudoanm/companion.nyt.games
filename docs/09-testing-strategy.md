# 09 — Testing strategy

## Extension

- URL targeting is exhaustively unit-tested — matches, trailing slashes, query
  strings, wrong hosts, non-URLs
- Widget and theming logic tested with jsdom fixtures
- Selector code tested against recorded DOM fixtures, not the live site

## Landing

- Route smoke tests and component behaviour tests per app-router conventions

## Gates

- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green
- Extension package step must produce v2 + v3 artifacts in CI
