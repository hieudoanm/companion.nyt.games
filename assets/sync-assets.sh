#!/usr/bin/env bash
# Sync canonical branding SVGs into packages/landing/public/.
#
#   assets/branding/svg/logo.svg  -> public/logo.svg
#   assets/branding/svg/favicon.svg -> public/favicon.svg
#   assets/branding/png/logo.png  -> public/logo.png
#   assets/branding/svg/og.svg    -> public/og.png (1200x630)
#   public/logo.svg               -> public/favicon.ico (16/32/48/256)
#   branding/svg/favicon.svg      -> extension public/icons/icon-{16,32,48,128}.png
#
# Requires rsvg-convert (librsvg); ImageMagick (magick) for favicon.ico.
# No-op when the repo has no packages/landing/public directory.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BRANDING_SVG="$REPO_ROOT/assets/branding/svg"
PUBLIC_DIR="$REPO_ROOT/packages/landing/public"

if [ ! -d "$PUBLIC_DIR" ]; then
  echo "no packages/landing/public — nothing to sync"
  exit 0
fi

command -v rsvg-convert >/dev/null 2>&1 || {
  echo "rsvg-convert is required but not installed" >&2
  echo "  macOS:  brew install librsvg" >&2
  exit 1
}

mkdir -p "$PUBLIC_DIR"

if [ -f "$BRANDING_SVG/logo.svg" ]; then
  cp "$BRANDING_SVG/logo.svg" "$PUBLIC_DIR/logo.svg"
  echo "copied $BRANDING_SVG/logo.svg -> $PUBLIC_DIR/logo.svg"
fi

if [ -f "$BRANDING_SVG/favicon.svg" ]; then
  cp "$BRANDING_SVG/favicon.svg" "$PUBLIC_DIR/favicon.svg"
  echo "copied $BRANDING_SVG/favicon.svg -> $PUBLIC_DIR/favicon.svg"
fi

if [ -f "$REPO_ROOT/assets/branding/png/logo.png" ]; then
  cp "$REPO_ROOT/assets/branding/png/logo.png" "$PUBLIC_DIR/logo.png"
  echo "copied assets/branding/png/logo.png -> $PUBLIC_DIR/logo.png"
fi

if [ -f "$BRANDING_SVG/og.svg" ]; then
  rsvg-convert -w 1200 -h 630 -o "$PUBLIC_DIR/og.png" "$BRANDING_SVG/og.svg"
  echo "rendered $BRANDING_SVG/og.svg -> $PUBLIC_DIR/og.png"
fi


EXT_ICONS_DIR="$REPO_ROOT/packages/extensions/browsers/typescript/public/icons"
if [ -d "$REPO_ROOT/packages/extensions/browsers/typescript/public" ] && [ -f "$BRANDING_SVG/favicon.svg" ]; then
  mkdir -p "$EXT_ICONS_DIR"
  for size in 16 32 48 128; do
    rsvg-convert -w "$size" -h "$size" -o "$EXT_ICONS_DIR/icon-$size.png" "$BRANDING_SVG/favicon.svg"
  done
  echo "rendered extension icons -> $EXT_ICONS_DIR/icon-{16,32,48,128}.png"
fi

if command -v magick >/dev/null 2>&1 && [ -f "$PUBLIC_DIR/favicon.svg" ]; then
  # magick cannot render SVG <text> on all systems — rasterize with
  # rsvg-convert first, then assemble the multi-size .ico from PNGs.
  tmpdir="$(mktemp -d)"
  trap 'rm -rf "$tmpdir"' EXIT
  for size in 16 32 48 256; do
    rsvg-convert -w "$size" -h "$size" -o "$tmpdir/logo-$size.png" "$PUBLIC_DIR/favicon.svg"
  done
  magick "$tmpdir/logo-16.png" "$tmpdir/logo-32.png" "$tmpdir/logo-48.png" \
    "$tmpdir/logo-256.png" "$PUBLIC_DIR/favicon.ico"
  echo "rendered $PUBLIC_DIR/favicon.ico (16/32/48/256)"
elif [ -f "$PUBLIC_DIR/favicon.svg" ]; then
  echo "note: 'magick' not found — favicon.ico left unchanged" >&2
fi
