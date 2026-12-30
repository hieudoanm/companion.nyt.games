# 01 — Requirements

## Functional

- Detect results on the supported game pages (Wordle, Connections, Strands,
  Spelling Bee, Mini)
- Record per-game results, streaks and aggregates in browser storage
- Surface stats without obstructing play — a small, dismissible widget
- Ship both MV2 and MV3 builds from one source
- Landing site presents downloads and docs as a static export

## Non-functional

- Zero network requests from the extension beyond the game pages themselves
- No permissions beyond what content scripts require
- Storage stays local (`storage.local`); data exportable by the user

## Constraints

- NYT markup is unstable — selectors must degrade gracefully, never break the
  game when a selector misses
- Clean-room: no NYT assets, copy or trade dress in the extension UI
