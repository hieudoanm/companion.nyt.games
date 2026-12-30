# Asset notes

`assets/branding/svg/` contains the editable vector masters. Generated rasters
live in `assets/branding/png/` and package `public/` directories; do not edit
generated files directly.

## Conventions

- Keep the mark flat and strictly black/white (`#0A0A0A` and `#FFFFFF` only).
- The glyph is `PiPuzzlePiece` from `react-icons/pi` (Phosphor Icons), matching
  the puzzle companion's Wordle, Strands, and Connections focus.
- `logo.svg` is the canonical app mark; `favicon.svg`, `square.svg` and `og.svg`
  are derived layouts.
- Run `assets/svg-to-png.sh` and `assets/sync-assets.sh` after changing a vector
  master.
