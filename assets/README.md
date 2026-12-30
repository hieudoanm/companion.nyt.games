# assets

Canonical branding sources for the NYT Games Companion.

- `branding/svg/` — editable vector masters (black/white only); the glyph is
  `PiPuzzlePiece` from `react-icons/pi` (Phosphor Icons)
- `branding/png/` — generated rasters (do not edit by hand)
- `svg-to-png.sh` — rasterise the masters into `branding/png/`
- `sync-assets.sh` — copy branding into package `public/` directories and render
  the browser-extension icon sizes

Both scripts require `rsvg-convert` (`brew install librsvg`); the favicon
pipeline also uses ImageMagick (`brew install imagemagick`).
