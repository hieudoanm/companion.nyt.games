# 11 — Deployment

## Extension

- CI packages zip (Firefox/Chrome upload), xpi and crx artifacts
- Rolling `latest` GitHub Release via manual `ci-release` dispatch
- Store submission is manual and out of CI scope for now

## Landing

- GitHub Pages project site, static export deployed on master pushes

## Secrets

- `GITHUB_TOKEN` suffices for CI; store signing keys, when they exist, live in
  the password manager — never in the repo
