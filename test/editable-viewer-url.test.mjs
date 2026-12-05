import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

// Load the TS module by stripping its type annotations at test time is avoided:
// this package ships a compiled lib/ built by scripts/build.mjs (see 0.0.7).
// Here we assert against the built JS output.
const src = readFileSync(new URL("../lib/editable-viewer-url.js", import.meta.url), "utf8");
const mod = await import(new URL("../lib/editable-viewer-url.js", import.meta.url).href);

test("0.0.7 — viewerUrl carries embedded editable intent (change A)", () => {
  const url = mod.buildEditableViewerUrl({
    viewerBase: "http://127.0.0.1:9080/univer-viewer/",
    fileKey: "abc123",
    editable: true,
    sessionId: "sess-1",
  });
  const p = new URL(url).searchParams;
  assert.equal(p.get("file"), "abc123");
  assert.equal(p.get("mode"), "embedded");
  assert.equal(p.get("scope"), "trunk");
  assert.equal(p.get("editable"), "true");
  assert.equal(p.get("sessionId"), "sess-1");
  // no worktree parameter: must not point at a review worktree
  assert.equal(p.get("worktree"), null);
});

test("0.0.7 — non-editable URL is plain standalone trunk", () => {
  const url = mod.buildEditableViewerUrl({
    viewerBase: "http://127.0.0.1:9080/univer-viewer",
    fileKey: "abc123",
  });
  const p = new URL(url).searchParams;
  assert.equal(p.get("mode"), null);
  assert.equal(p.get("editable"), null);
  assert.equal(p.get("scope"), null);
});

test("0.0.8 — readEditable decodes literal true/false/null", () => {
  assert.equal(mod.readEditable(new URLSearchParams("editable=true")), true);
  assert.equal(mod.readEditable(new URLSearchParams("editable=false")), false);
  assert.equal(mod.readEditable(new URLSearchParams("")), null);
});

test("0.0.8 — trunkEditableNow: embedded editable=true wins over pending worktrees (change B)", () => {
  const embedded = new URLSearchParams("mode=embedded&scope=trunk&editable=true");
  assert.equal(mod.trunkEditableNow(embedded, 3, false), true);
});

test("0.0.8 — trunkEditableNow: standalone with pending worktree stays read-only", () => {
  const standalone = new URLSearchParams("");
  assert.equal(mod.trunkEditableNow(standalone, 1, false), false);
  assert.equal(mod.trunkEditableNow(standalone, 1, true), true);
  assert.equal(mod.trunkEditableNow(standalone, 0, false), true);
});
