/**
 * Editable viewer URL + gate — the minimal, dependency-free slice of the
 * editable-sidebar capability.
 *
 * Extracted from `dsh-edge-office` v0.6.2 (Apache-2.0). Original sites:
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
  /**
   * Opt into the embedded trunk shell. The sidebar keeps this false: switching
   * to `mode=embedded` hides the whole Topbar (AppView renders it only when
   * standalone), and the Topbar is where the "editable / Edit anyway" control
   * lives. Leaving it standalone + relying on trunkEditableNow() preserves the
   * pending-worktree review gate (AGENTS.md §5).
   */
  embedded?: boolean;
  /**
   * Force `editable=true`. Off by default — forcing it bypasses the review gate.
   * Only set true where a draft-worktree write is explicitly acceptable.
   */
  editable?: boolean;
  /** DSH session id appended by the host state route. */
  sessionId?: string;
}

/** URLSearchParams-based builder, mirroring the upstream string concatenation. */
export function buildEditableViewerUrl(options: EditableViewerOptions): string {
  const base = options.viewerBase.replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("file", options.fileKey);
  if (options.embedded) {
    params.set("mode", "embedded");
    params.set("scope", "trunk");
  }
  if (options.editable) params.set("editable", "true");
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
 * Matches upstream trunkEditableNow (app.tsx:781-786) exactly:
 * - embedded with an explicit editable flag wins (opt-in signal only).
 * - otherwise editable when nothing is pending, or after an explicit opt-in.
 * The sidebar uses the default standalone path (no forced editable), so a fresh
 * file with no pending worktree is already editable, and a file with pending
 * worktrees stays locked until the visible "Edit anyway" confirm (startTrunkEdit).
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
