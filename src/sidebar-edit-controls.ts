/**
 * Change C — keep the viewer's edit controls visible in a narrow sidebar.
 *
 * Extracted from `dsh-univer-office` v0.6.2, src/client/styles/worktree.ts and
 * src/viewer-app/ui/app-view.tsx:786-795. The original topbar lets the
 * `Lock + Edit anyway` / `Pencil + editable` controls get pushed out of view
 * when the sidebar iframe is narrow, so the user cannot reach the opt-in.
 *
 * Integration note (important, honest about the boundary): the DSH sidebar tab
 * is a React component (cf. dsh-brief-sidebar: sidebarRightTabs +
 * sidebar.right.pane.tab) while the Univer viewer is a separate web app
 * (`/univer-viewer/` on gateway 9080). Outer-page CSS cannot style elements
 * inside the iframe. Therefore this module exports a CSS TEXT SNIPPET to be
 * injected INTO the viewer document (by the viewer build or an injected style
 * tag), not a rule applied from the host page. With `mode=embedded&editable=true`
 * from buildEditableViewerUrl, the control is already enabled; this CSS only
 * guarantees it stays reachable at narrow widths.
 */

export const SIDEBAR_EDIT_CONTROLS_CSS = `
/* dsh-edge-office: keep trunk edit opt-in reachable in a narrow sidebar iframe */
.uvf_topbar,
[data-univer-viewer-topbar] {
  flex-wrap: nowrap;
  overflow: visible;
}
.uvf_topbar [data-edit-control],
[data-univer-viewer-topbar] [data-edit-control] {
  flex: 0 0 auto;
  min-width: 28px;
  white-space: nowrap;
}
@media (max-width: 480px) {
  .uvf_topbar [data-edit-control],
  [data-univer-viewer-topbar] [data-edit-control] {
    min-width: 24px;
    order: -1;
  }
}
`;

/** A style-tag injector for hosts that can run script inside the viewer iframe. */
export function sidebarEditControlsStyleTag(): string {
  return `<style data-dsh-edge-office="sidebar-edit-controls">${SIDEBAR_EDIT_CONTROLS_CSS}</style>`;
}
