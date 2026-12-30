# 06 — API specification

No network API. The specification surface is internal.

## Extension modules

- `content/pages` — URL targeting: exact game paths on `www.nytimes.com`
- `content/styles` — injected presentation for companion UI elements
- `features/floating-widget` — the dismissible stats widget
- `features/theme` — light/dark adaptation to the host page

## Storage contract

- Keys namespaced `nyt-games-companion:*`
- Schema key `nyt-games-companion:schema` holds the version integer
- Export format: a single JSON document of all results, stable across versions
  for user archiving
