# Contributing

## Setup

- Node.js `>=22.19.0`, pnpm `11.23.0`
- `pnpm install`

## Checks

- `pnpm run build` — generate `lib/`
- `npm pack --dry-run --registry=https://registry.npmjs.org` — verify `prepack` fires and `lib/` is packed

## Release discipline

This project uses fine-grained releases: one version per task.

1. Bump `package.json` version, commit, tag `vX.Y.Z`, push.
2. `npm publish --registry=https://registry.npmjs.org --tag latest` (explicit registry; default npmrc points at a mirror).
3. Wait for npm's async staged release to settle, then verify with
   `npm view dsh-edge-office version --registry=https://registry.npmjs.org`.
   Do not trust publish output; a transient `0.0.0-stage` may appear right after publish.
4. Create a GitHub Release for the tag with compatibility notes.

Build artifacts (`lib/`, `artifacts/`, `dist/`, `*.tgz`) are gitignored and must never be committed.
