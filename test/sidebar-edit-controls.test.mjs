import assert from "node:assert/strict";
import test from "node:test";

const mod = await import(new URL("../lib/sidebar-edit-controls.js", import.meta.url).href);

test("0.0.8 — change C: CSS keeps edit controls non-shrinking", () => {
  const css = mod.SIDEBAR_EDIT_CONTROLS_CSS;
  assert.match(css, /\[data-edit-control\]/);
  assert.match(css, /flex:\s*0 0 auto/);
  assert.match(css, /min-width/);
});

test("0.0.8 — change C: narrow-width media query present", () => {
  assert.match(mod.SIDEBAR_EDIT_CONTROLS_CSS, /@media\s*\(max-width:\s*480px\)/);
});

test("0.0.8 — change C: style tag is self-contained", () => {
  const tag = mod.sidebarEditControlsStyleTag();
  assert.ok(tag.startsWith("<style"));
  assert.ok(tag.includes("data-dsh-edge-office=\"sidebar-edit-controls\""));
  assert.ok(tag.includes(mod.SIDEBAR_EDIT_CONTROLS_CSS));
  assert.ok(tag.endsWith("</style>"));
});
