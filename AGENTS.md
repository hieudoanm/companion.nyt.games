# NYT Games tools

Browser extension, data package, and local landing/proxy app for
[NYT Games](https://www.nytimes.com/games).

## Structure

```text
@companion.nyt.games/workspace/
├── packages/
│   ├── data/                    # WordsAPI data + validators/exporters
│   ├── extensions/
│   │   └── browsers/
│   │       ├── typescript/      # WebExtension, shared API logic, CLI
│   │       └── swift/           # Safari wrapper notes
│   └── landing/                 # Local web/proxy app and static landing assets
```

## Commands

```bash
pnpm install
pnpm build                                             # extension, CLI, and landing
pnpm cli -- today                                      # answers + definitions
pnpm cli -- download-words                             # packages/data/src/words.json
pnpm start                                             # local web app on :4173
pnpm --filter @@companion.nyt.games/workspace/browser package     # extension archives
```

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm validate:data
pnpm export:wordle
```

Per-package conventions live in each package's `AGENTS.md`.
