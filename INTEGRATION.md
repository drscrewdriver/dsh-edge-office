# Integration guide

`dsh-edge-office` ships the **decision layer** of an editable Univer sidebar: it does not bundle the Univer editor itself. This document explains what it provides, how to wire it into a real DSH host, and where its boundary is.

## What this package provides

| Export | Purpose | Upstream origin (v0.6.2) |
| --- | --- | --- |
| `buildEditableViewerUrl(options)` | Build the viewer URL that makes the sidebar trunk editable (`mode=embedded&scope=trunk&editable=true`) | `src/host/provider/gateway-univer-service.ts:585-587` |
| `readMode`, `readEditable`, `trunkEditableNow` | Decode the URL and reproduce the edit gate | `src/viewer-app/core/config.ts:140-164`, `src/viewer-app/ui/app.tsx:781-786` |
| `SIDEBAR_EDIT_CONTROLS_CSS`, `sidebarEditControlsStyleTag()` | Keep the edit opt-in reachable in a narrow sidebar iframe | `src/client/styles/worktree.ts`, `src/viewer-app/ui/app-view.tsx:786-795` |

All are zero-dependency pure functions in TypeScript, compiled to `lib/` at pack time with Node 22's `module.stripTypeScriptTypes()`.

## How DSH sidebars work (verified)

DSH's own sidebar plugins (e.g. `dsh-brief-sidebar`) register a **browser-side React tab**:

1. `ctx.sidebarRightTabs.register({ id, kind, title, guide })` — define the tab type.
2. `sidebar.right.pane.tab` keyed by `id` — render the tab body.
3. Both services are acquired through deferred `ctx.inject`, never a root `ctx.get`.

The Univer editor, however, is a **separate web app** served by the collaboration gateway (`/univer-viewer/` on port 9080 by default). So a sidebar tab that shows an editable document still needs an `<iframe>` whose `src` is the URL built by `buildEditableViewerUrl`.

## Wiring it up

```js
import { buildEditableViewerUrl, sidebarEditControlsStyleTag } from "dsh-edge-office";

const src = buildEditableViewerUrl({
  viewerBase: "http://127.0.0.1:9080/univer-viewer",
  fileKey: gatewayFileKey,   // opaque gateway file key from the host state route
  editable: true,            // the deliberate opt-in for the sidebar
  sessionId: dshSessionId,   // appended by the host state route
});

// Render inside the tab body:
//   <iframe src={src} />
//
// Inject the CSS INTO the viewer document (outer CSS cannot cross the iframe
// boundary): append sidebarEditControlsStyleTag() to the viewer's <head> via
// the viewer build, or a same-origin injected-style hook.
```

The host state route should append `sessionId` only after authorizing the resource, as the upstream does (`src/host/webServer/routes/state.ts:34`).

## Edit gate semantics

- `mode=embedded` + `editable=true` → trunk is editable even when a worktree is pending (this is the sidebar case).
- `editable=false` → explicitly read-only.
- no `editable` param → editable only when no pending worktrees, or after `trunkEditingOptIn`.

The confirmation dialog (`startTrunkEdit` in upstream) is a **host-side** concern and is not bypassed by this package: passing `editable=true` is the deliberate opt-in signal from the host that already asked for confirmation.

## Boundaries / what is NOT included

- No Univer SDK, gateway, worker, or viewer binary — those remain upstream (`dream-num/dsh-univer-office` v0.6.2, 100+ private `@univerjs-pro/*` packages).
- No PPTD ↔ pptx bridge; SlideStudio decks are not editable through this package.
- The CSS snippet targets the upstream viewer's DOM hooks (`[data-edit-control]`, `[data-univer-viewer-topbar]`). If the viewer markup changes, the selectors must be updated here.
- Visual verification of the narrow-sidebar layout requires a real running viewer; the tests here assert the generated CSS text and URL parameters, not pixels.

## Compatibility

See `COMPATIBILITY.md`. Declared peer range covers DSH `0.2.0-rc.1` – `0.2.3-alpha.4`; no `engines.dsh` gate.
