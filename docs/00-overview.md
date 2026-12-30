# 00 — Overview

NYT Games Companion is a local-first companion for the New York Times daily
puzzles — Wordle, Connections, Strands, Spelling Bee and the Mini crossword. A
browser extension enhances the game pages and tracks results, stats and streaks
entirely on the user's device.

## Scope

- Browser extension (Manifest V2 + V3) for the NYT Games pages
- Landing site with downloads and documentation
- Local statistics across all daily games in one place

## Goals

- Local-first: no account, no server, nothing leaves the device
- Unobtrusive: the games stay the NYT's; the companion adds, never replaces
- Tiny footprint: content scripts on game pages only, no background workers

## Non-goals

- Not affiliated with or endorsed by The New York Times
- No solving assistance or answer revelation — stats, not spoilers
- No sync, accounts, telemetry or backend
