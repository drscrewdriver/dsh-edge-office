# Changelog

All notable changes to `dsh-edge-office`. Versions follow fine-grained, one-per-task releases starting at `0.0.0`.

## 0.1.1 — upstream baseline + editable-sidebar changes (hard route)

- Import full `dream-num/dsh-univer-office` v0.6.2 source (`src/`, `packages/`, `skills/`,
  `docs/`, `scripts/`, `test/`, build configs) as the real codebase; identity migrated to
  `dsh-edge-office` (module id, cordis patch name, repo refs). Upstream typosquat `redirects/` dropped.
- Baseline gate green: `pnpm install` (639 pkgs, Pro packages from the public Univer insider registry),
  `typecheck`, `lint` (0 errors), `build:lib/worker/gateway/viewer`.
- Change A (safe): the sidebar trunk `viewerUrl` stays in the standalone shell — forcing
  `editable=true` or `mode=embedded` would bypass the review gate / hide the Topbar control.
- Change C: topbar edit-control group is `shrink-0` + `data-slot="topbar-edit"` so the
  "editable / Edit anyway" control stays visible in a narrow sidebar iframe.
- New tests: `test/unit/editable-sidebar.test.ts` (7), `test/unit/compatibility.test.ts` (5),
  `test/e2e/sidebar-edit.test.ts` (narrow-viewport visibility + Sheet write-back via worktree merge).

## 0.1.0 — first usable release

- Full gate: 12 tests green, `git diff --check` clean, pack contents verified.
- Documentation set complete: README (EN/ZH), COMPATIBILITY, INTEGRATION, CONTRIBUTING.
- Decision layer for an editable Univer sidebar is ready: URL builder + edit gate + narrow-sidebar CSS slice.

## 0.0.9 — integration guide

- Add `INTEGRATION.md` (decision layer scope, DSH native sidebar wiring, honest boundaries).
- Refresh README to current status; drop stale `pnpm-lock.yaml` from the failed peer install.

## 0.0.8 — change C

- Add `sidebar-edit-controls.ts`: CSS snippet + style-tag injector keeping the edit opt-in reachable in a narrow iframe.

## 0.0.7 — changes A/B

- Add `editable-viewer-url.ts`: `buildEditableViewerUrl` (A), `readMode`/`readEditable`/`trunkEditableNow` (B).
- Zero-dependency build via Node 22 `stripTypeScriptTypes`.

## 0.0.6 — skills reference

- Import upstream v0.6.2 `skills/` (12 skills) as `upstream-skills/` reference.

## 0.0.5 — docs reference

- Import upstream v0.6.2 `docs/` (21 files) as `upstream-docs/` reference.

## 0.0.4 — compatibility tests

- Add self-contained `compatibility.test.mjs` (4 assertions, no external deps).

## 0.0.3 — compatibility declaration

- Add `peerDependencies` covering DSH 0.2.0-rc.1 – 0.2.3-alpha.4, no `engines.dsh`; add `COMPATIBILITY.md`.

## 0.0.2 — package metadata

- Add `exports` map and `README.zh-CN.md`.

## 0.0.1 — release tooling

- Add GitHub Actions check (build + pack dry-run) and `CONTRIBUTING.md` with release discipline.

## 0.0.0 — scaffold

- Initial package skeleton, LICENSE, README, `prepack` + `publishConfig` pinned to npmjs.
