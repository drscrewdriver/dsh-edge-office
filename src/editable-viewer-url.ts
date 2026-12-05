/**
 * Editable viewer URL + gate — the minimal, dependency-free slice of the
 * editable-sidebar capability.
 *
 * Extracted from `dsh-univer-office` v0.6.2 (Apache-2.0). Original sites:
 * - URL intent:   src/host/provider/gateway-univer-service.ts:585-587
 * - gate decode:  src/viewer-app/core/config.ts:140-164  (readAppMode/readEditable)
 * - gate apply:   src/viewer-app/ui/app.tsx:781-786      (trunkEditableNow)
 *
 * Why a pure-function slice instead of copying those files: they are 681/1624
 * lines tied to 100+ private Univer packages. This project ships a lightweight
 * package with one version per task; the two decisions that make the sidebar
 * editable are captured here, unit-testable with zero dependencies.
 *
 * DSH's own sidebars (dsh-brief-sidebar) mount React tabs via
 * `sidebarRightTabs` + `sidebar.right.pane.tab`; the Univer editor is a
 * separate web app (gateway 9080). The tab body still needs an iframe whose
 * `src` is the URL built below.
 */

export type ViewerMode = "standalone" | "embedded";
export type ContentScope = "trunk" | "worktree" | "mergePreview";

export interface EditableViewerOptions {
  /** Base viewer origin, e.g. http://127.0.0.1:9080/univer-viewer */
  viewerBase: string;
  /** Gateway file key (opaque to this module). */
  fileKey: string;
  /** Ask for the embedded, editable trunk route (the sidebar case). */
  editable?: boolean;
  /** DSH session id appended by the host state route. */
  sessionId?: string;
}

/** URLSearchParams-based builder, mirroring the upstream string concatenation. */
export function buildEditableViewerUrl(options: EditableViewerOptions): string {
  const base = options.viewerBase.replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("file", options.fileKey);
  if (options.editable) {
    params.set("mode", "embedded");
    params.set("scope", "trunk");
    params.set("editable", "true");
  }
  if (options.sessionId) params.set("sessionId", options.sessionId);
  return `${base}/?${params.toString()}`;
}

/** Matches upstream readAppMode: only literal `embedded` yields embedded. */
export function readMode(params: URLSearchParams): ViewerMode {
  return params.get("mode") === "embedded" ? "embedded" : "standalone";
}

/** Matches upstream readEditable: literal true/false, otherwise null. */
export function readEditable(params: URLSearchParams): boolean | null {
  const value = params.get("editable");
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

/**
 * Matches upstream trunkEditableNow (app.tsx:781-786):
 * - embedded with an explicit editable flag wins (our sidebar sets true).
 * - otherwise editable when nothing is pending, or after an explicit opt-in.
 * The confirmation dialog (startTrunkEdit) is a host-side concern and is not
 * bypassed here — passing editable=true is the deliberate opt-in signal.
 */
export function trunkEditableNow(
  params: URLSearchParams,
  pendingWorktreeCount: number,
  trunkEditingOptIn: boolean,
): boolean {
  const mode = readMode(params);
  const initEditable = mode === "embedded" ? readEditable(params) : null;
  if (mode === "embedded" && initEditable !== null) return initEditable;
  return pendingWorktreeCount === 0 || trunkEditingOptIn;
}
