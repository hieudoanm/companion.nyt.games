# 12 — Operations

## Routine maintenance

- When NYT ships markup changes, detection may silently miss results — check
  fixtures against live pages periodically and update selectors
- Keep dependencies pinned; batch updates deliberately

## Release flow

- Master push → extension CI packages artifacts
- Manual dispatch refreshes the rolling `latest` release

## Failure modes

- Selector misses must degrade silently — never break or annotate the game
  itself; a missed result is recoverable, a broken game page is not
- Storage schema drift: bump the schema key and migrate; never drop history
