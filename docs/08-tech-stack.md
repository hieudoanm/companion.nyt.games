# 08 — Tech stack

## Extension

- TypeScript strict, esbuild-style bundling to a single content script
- MV2 + MV3 manifests generated from one source; zip/xpi/crx packaging
- Vitest + Testing Library for unit coverage
- Swift/XCode wrapper shell for Safari

## Landing

- Next.js static export → GitHub Pages
- Tailwind CSS v4 + DaisyUI v5

## Workspace

- pnpm + Turborepo target layout (see architecture note on transition)
- prettier + eslint; husky + lint-staged + commitlint
- GitHub Actions: extension CI (typecheck/lint/test/package), landing CI,
  rolling release
