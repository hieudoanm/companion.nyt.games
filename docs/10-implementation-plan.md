# 10 — Implementation plan

## Done

- Repo scaffold: workspace, hooks, CI, branding (G tile glyph)
- Extension skeleton with correct game-page targeting and full test coverage of
  the targeting logic
- Landing site structure with coherent product copy

## Next

1. Wordle result detection — the first vertical slice, with DOM fixtures
2. Storage schema + migration harness
3. Stats widget rendering per-game streaks
4. Remaining games: Connections, Strands, Spelling Bee, Mini
5. JSON export of the result archive
6. Safari wrapper validation

## Risks

- NYT DOM instability — mitigated by fixture-tested selectors and graceful
  degradation
- Workspace tooling transition must settle before CI is meaningful
