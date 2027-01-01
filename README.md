# @companion.nyt.games/workspace

A local companion for NYT Wordle, Strands, and Connections.

It can:

- reveal the daily Wordle answer,
- reveal the daily Strands spangram and theme words,
- group the 16 daily Connections cards and look up their definitions,
- keep the WordsAPI master word list in `packages/data/src/words.json`,
- export lowercase five-letter words to `packages/data/src/wordle-words.json`,
- look up definitions through WordsAPI.

The NYT puzzle endpoints used here are undocumented and may change.

## Setup

```sh
pnpm install
pnpm build
```

## CLI

The CLI is built from `packages/extensions/browsers/typescript/src/cli.ts`; shared API logic lives beside it in `src/lib/`.

```sh
pnpm cli -- today
pnpm cli -- wordle 2026-12-29
pnpm cli -- strands 2026-12-29
pnpm cli -- connections 2026-12-29
pnpm cli -- define "galois theory"
pnpm cli -- download-words
```

`download-words` writes `packages/data/src/words.json` by default. Add `--json` to game and definition commands for machine-readable output.

## Data

```sh
pnpm validate:data
pnpm export:wordle
```

The raw word list includes punctuation, digits, and multi-word phrases. Consumers must filter it before using it as a clean single-word dictionary.

## Local web app

```sh
pnpm start
```

Open <http://localhost:4173>. The local server proxies NYT and WordsAPI requests because those endpoints do not send browser CORS headers.

## Browser extension

Build it with `pnpm build`, then load one of these directories as an unpacked extension:

- Chromium / Manifest V3: `packages/extensions/browsers/typescript/dist/v3`
- Firefox / Manifest V2: `packages/extensions/browsers/typescript/dist/v2`

The extension adds a floating companion launcher to Wordle, Strands, and Connections pages. Opening the launcher reveals that day's answer data and definitions.

A Safari conversion helper is documented in `packages/extensions/browsers/swift/README.md`.
